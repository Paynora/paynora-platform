-- =====================================================
-- Paynora Phase 5: Developer API tables
-- =====================================================

-- 1. api_requests: log every API call
create table if not exists public.api_requests (
  id uuid primary key default gen_random_uuid(),
  merchant_id uuid references public.merchants(id) on delete set null,
  api_key_id uuid references public.api_keys(id) on delete set null,
  method text not null,
  path text not null,
  status_code int not null,
  duration_ms int,
  ip text,
  user_agent text,
  error_message text,
  created_at timestamptz not null default now()
);

create index if not exists idx_api_requests_merchant on public.api_requests(merchant_id, created_at desc);
create index if not exists idx_api_requests_key on public.api_requests(api_key_id, created_at desc);

alter table public.api_requests enable row level security;

drop policy if exists "Merchants view own api requests" on public.api_requests;
create policy "Merchants view own api requests"
  on public.api_requests for select
  using (public.is_merchant_member(merchant_id));

-- 2. idempotency_keys: store idempotency key per merchant
create table if not exists public.idempotency_keys (
  id uuid primary key default gen_random_uuid(),
  merchant_id uuid not null references public.merchants(id) on delete cascade,
  key text not null,
  response jsonb not null,
  status_code int not null,
  created_at timestamptz not null default now(),
  unique (merchant_id, key)
);

create index if not exists idx_idempotency_merchant on public.idempotency_keys(merchant_id);

alter table public.idempotency_keys enable row level security;

-- No direct client access; Edge Functions use service role
drop policy if exists "idempotency no client" on public.idempotency_keys;

-- 3. rate_limits: simple per-key counter
create table if not exists public.rate_limits (
  id uuid primary key default gen_random_uuid(),
  api_key_id uuid not null references public.api_keys(id) on delete cascade,
  window_start timestamptz not null,
  count int not null default 0,
  unique (api_key_id, window_start)
);

alter table public.rate_limits enable row level security;

-- 4. Helper: verify API key hash and return merchant_id
create or replace function public.verify_api_key(p_hash text)
returns table (key_id uuid, merchant_id uuid)
language sql
security definer
stable
set search_path = public
as $$
  select id, merchant_id
  from public.api_keys
  where key_hash = p_hash
    and revoked_at is null
  limit 1;
$$;

grant execute on function public.verify_api_key(text) to anon, authenticated;

-- 5. Helper: rate limit check
create or replace function public.check_rate_limit(
  p_key_id uuid,
  p_limit int default 100
)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare
  v_window timestamptz := date_trunc('minute', now());
  v_count int;
begin
  insert into public.rate_limits (api_key_id, window_start, count)
  values (p_key_id, v_window, 1)
  on conflict (api_key_id, window_start)
  do update set count = public.rate_limits.count + 1
  returning count into v_count;

  return v_count <= p_limit;
end;
$$;

<<<<<<< HEAD
grant execute on function public.check_rate_limit(uuid, int) to anon, authenticated;
=======
grant execute on function public.check_rate_limit(uuid, int) to anon, authenticated;
>>>>>>> 74504e9 (Phase 5: Developer API (Edge Function + docs + logs))
