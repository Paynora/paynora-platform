-- =====================================================
-- Paynora Phase 4: Merchants, API Keys, Payment Requests
-- =====================================================

-- 1. merchants
create table if not exists public.merchants (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  slug text not null unique,
  description text,
  website text,
  status text not null default 'active' check (status in ('active','suspended')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_merchants_owner on public.merchants(owner_id);
create index if not exists idx_merchants_slug on public.merchants(slug);

-- 2. merchant_members (future multi-member support)
create table if not exists public.merchant_members (
  id uuid primary key default gen_random_uuid(),
  merchant_id uuid not null references public.merchants(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null default 'owner' check (role in ('owner','admin','member')),
  created_at timestamptz not null default now(),
  unique (merchant_id, user_id)
);

create index if not exists idx_merchant_members_user on public.merchant_members(user_id);

-- 3. api_keys (store hash only)
create table if not exists public.api_keys (
  id uuid primary key default gen_random_uuid(),
  merchant_id uuid not null references public.merchants(id) on delete cascade,
  name text not null default 'Default key',
  key_prefix text not null,
  key_hash text not null unique,
  last_used_at timestamptz,
  revoked_at timestamptz,
  created_at timestamptz not null default now()
);

create index if not exists idx_api_keys_merchant on public.api_keys(merchant_id);

-- 4. payment_requests
create table if not exists public.payment_requests (
  id uuid primary key default gen_random_uuid(),
  merchant_id uuid not null references public.merchants(id) on delete cascade,
  amount bigint not null check (amount > 0),
  currency text not null default 'PN',
  description text,
  status text not null default 'pending' check (status in ('pending','completed','cancelled','expired')),
  reference text not null unique,
  checkout_token text not null unique,
  expires_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_pr_merchant on public.payment_requests(merchant_id);
create index if not exists idx_pr_status on public.payment_requests(status);
create index if not exists idx_pr_checkout_token on public.payment_requests(checkout_token);

-- 5. updated_at triggers
create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists merchants_set_updated_at on public.merchants;
create trigger merchants_set_updated_at
  before update on public.merchants
  for each row execute function public.set_updated_at();

drop trigger if exists payment_requests_set_updated_at on public.payment_requests;
create trigger payment_requests_set_updated_at
  before update on public.payment_requests
  for each row execute function public.set_updated_at();

-- 6. RLS
alter table public.merchants enable row level security;
alter table public.merchant_members enable row level security;
alter table public.api_keys enable row level security;
alter table public.payment_requests enable row level security;

-- Helper: is current user a member of merchant?
create or replace function public.is_merchant_member(p_merchant_id uuid)
returns boolean
language sql
security definer
stable
set search_path = public
as $$
  select exists (
    select 1
    from public.merchant_members
    where merchant_id = p_merchant_id
      and user_id = auth.uid()
  );
$$;

grant execute on function public.is_merchant_member(uuid) to authenticated;

-- merchants policies
drop policy if exists "Merchants view own" on public.merchants;
create policy "Merchants view own"
  on public.merchants for select
  using (public.is_merchant_member(id));

drop policy if exists "Merchants update own" on public.merchants;
create policy "Merchants update own"
  on public.merchants for update
  using (public.is_merchant_member(id))
  with check (public.is_merchant_member(id));

-- merchant_members policies
drop policy if exists "Members view own membership" on public.merchant_members;
create policy "Members view own membership"
  on public.merchant_members for select
  using (user_id = auth.uid());

-- api_keys policies
drop policy if exists "Merchants view own api keys" on public.api_keys;
create policy "Merchants view own api keys"
  on public.api_keys for select
  using (public.is_merchant_member(merchant_id));

-- payment_requests policies
drop policy if exists "Merchants view own payment requests" on public.payment_requests;
create policy "Merchants view own payment requests"
  on public.payment_requests for select
  using (public.is_merchant_member(merchant_id));

-- 7. RPC: create merchant
create or replace function public.rpc_create_merchant(
  p_name text,
  p_slug text,
  p_description text default null,
  p_website text default null
)
returns public.merchants
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_merchant public.merchants;
begin
  if v_uid is null then raise exception 'UNAUTHENTICATED'; end if;
  if p_name is null or length(trim(p_name)) < 2 then raise exception 'INVALID_NAME'; end if;
  if p_slug is null or p_slug !~ '^[a-z0-9-]+$' then raise exception 'INVALID_SLUG'; end if;

  insert into public.merchants (owner_id, name, slug, description, website)
  values (v_uid, trim(p_name), p_slug, p_description, p_website)
  returning * into v_merchant;

  insert into public.merchant_members (merchant_id, user_id, role)
  values (v_merchant.id, v_uid, 'owner')
  on conflict (merchant_id, user_id) do nothing;

  return v_merchant;
end;
$$;

grant execute on function public.rpc_create_merchant(text, text, text, text) to authenticated;

-- 8. RPC: list merchants for current user
create or replace function public.rpc_list_merchants()
returns setof public.merchants
language sql
security definer
stable
set search_path = public
as $$
  select m.*
  from public.merchants m
  join public.merchant_members mm on mm.merchant_id = m.id
  where mm.user_id = auth.uid()
  order by m.created_at desc;
$$;

grant execute on function public.rpc_list_merchants() to authenticated;

-- 9. RPC: create API key
-- Generates a random key, stores its hash, returns plaintext ONCE
create or replace function public.rpc_create_api_key(
  p_merchant_id uuid,
  p_name text default 'Default key'
)
returns table (id uuid, name text, key_prefix text, api_key text)
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_raw text;
  v_prefix text;
  v_hash text;
  v_id uuid;
begin
  if v_uid is null then raise exception 'UNAUTHENTICATED'; end if;
  if not public.is_merchant_member(p_merchant_id) then
    raise exception 'FORBIDDEN';
  end if;

  -- 32 bytes random -> hex (64 chars)
  v_raw := 'pn_live_' || encode(gen_random_bytes(24), 'hex');
  v_prefix := substring(v_raw from 1 for 12);
  v_hash := encode(digest(v_raw, 'sha256'), 'hex');

  insert into public.api_keys (merchant_id, name, key_prefix, key_hash)
  values (p_merchant_id, coalesce(p_name, 'Default key'), v_prefix, v_hash)
  returning api_keys.id into v_id;

  return query select v_id, coalesce(p_name,'Default key'), v_prefix, v_raw;
end;
$$;

-- digest() requires pgcrypto
create extension if not exists pgcrypto;

grant execute on function public.rpc_create_api_key(uuid, text) to authenticated;

-- 10. RPC: revoke API key
create or replace function public.rpc_revoke_api_key(p_key_id uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_merchant uuid;
begin
  if auth.uid() is null then raise exception 'UNAUTHENTICATED'; end if;

  select merchant_id into v_merchant from public.api_keys where id = p_key_id;
  if v_merchant is null then raise exception 'NOT_FOUND'; end if;

  if not public.is_merchant_member(v_merchant) then
    raise exception 'FORBIDDEN';
  end if;

  update public.api_keys set revoked_at = now() where id = p_key_id;
end;
$$;

grant execute on function public.rpc_revoke_api_key(uuid) to authenticated;

-- 11. RPC: create payment request
create or replace function public.rpc_create_payment_request(
  p_merchant_id uuid,
  p_amount bigint,
  p_description text default null,
  p_expires_in_minutes int default 30
)
returns public.payment_requests
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_ref text;
  v_token text;
  v_pr public.payment_requests;
begin
  if v_uid is null then raise exception 'UNAUTHENTICATED'; end if;
  if not public.is_merchant_member(p_merchant_id) then
    raise exception 'FORBIDDEN';
  end if;
  if p_amount is null or p_amount <= 0 then raise exception 'INVALID_AMOUNT'; end if;

  v_ref := 'pr_' || encode(gen_random_bytes(8), 'hex');
  v_token := encode(gen_random_bytes(24), 'hex');

  insert into public.payment_requests
    (merchant_id, amount, description, reference, checkout_token, expires_at)
  values
    (p_merchant_id, p_amount, p_description, v_ref, v_token,
     now() + (greatest(p_expires_in_minutes, 1) || ' minutes')::interval)
  returning * into v_pr;

  return v_pr;
end;
$$;

grant execute on function public.rpc_create_payment_request(uuid, bigint, text, int) to authenticated;

-- 12. RPC: cancel payment request
create or replace function public.rpc_cancel_payment_request(p_pr_id uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_pr public.payment_requests;
begin
  if auth.uid() is null then raise exception 'UNAUTHENTICATED'; end if;

  select * into v_pr from public.payment_requests where id = p_pr_id for update;
  if not found then raise exception 'NOT_FOUND'; end if;
  if not public.is_merchant_member(v_pr.merchant_id) then raise exception 'FORBIDDEN'; end if;

  if v_pr.status <> 'pending' then
    raise exception 'INVALID_STATE';
  end if;

  update public.payment_requests
  set status = 'cancelled'
  where id = p_pr_id;
end;
$$;

grant execute on function public.rpc_cancel_payment_request(uuid) to authenticated;
