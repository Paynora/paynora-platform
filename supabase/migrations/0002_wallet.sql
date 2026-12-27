-- =====================================================
-- Paynora Phase 3: PN Credits wallet + transactions
-- =====================================================

-- 1. wallets: one wallet per user, integer balance (PN Credits)
create table if not exists public.wallets (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references auth.users(id) on delete cascade,
  balance bigint not null default 0 check (balance >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 2. wallet_transactions: immutable ledger
create table if not exists public.wallet_transactions (
  id uuid primary key default gen_random_uuid(),
  wallet_id uuid not null references public.wallets(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  type text not null check (type in ('credit','debit','transfer_in','transfer_out','adjustment')),
  amount bigint not null check (amount > 0),
  balance_after bigint not null check (balance_after >= 0),
  reference text not null unique,
  status text not null default 'completed' check (status in ('pending','completed','failed','reversed')),
  description text,
  counterparty_user_id uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now()
);

create index if not exists idx_wallet_tx_wallet on public.wallet_transactions(wallet_id, created_at desc);
create index if not exists idx_wallet_tx_user on public.wallet_transactions(user_id, created_at desc);

-- 3. RLS
alter table public.wallets enable row level security;
alter table public.wallet_transactions enable row level security;

drop policy if exists "Users view own wallet" on public.wallets;
create policy "Users view own wallet"
  on public.wallets for select
  using (auth.uid() = user_id);

drop policy if exists "Users view own transactions" on public.wallet_transactions;
create policy "Users view own transactions"
  on public.wallet_transactions for select
  using (auth.uid() = user_id);

-- No direct insert/update/delete from client. All changes go through SECURITY DEFINER functions.

-- 4. updated_at trigger
create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists wallets_set_updated_at on public.wallets;
create trigger wallets_set_updated_at
  before update on public.wallets
  for each row execute function public.set_updated_at();

-- 5. Auto-create wallet on new user
create or replace function public.handle_new_wallet()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.wallets (user_id, balance)
  values (new.id, 0)
  on conflict (user_id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created_wallet on auth.users;
create trigger on_auth_user_created_wallet
  after insert on auth.users
  for each row execute function public.handle_new_wallet();

-- Backfill wallets for existing users
insert into public.wallets (user_id, balance)
select id, 0 from auth.users
on conflict (user_id) do nothing;

-- 6. Core: credit (add PN Credits) — internal use only
create or replace function public.wallet_credit(
  p_user_id uuid,
  p_amount bigint,
  p_type text,
  p_description text,
  p_counterparty uuid default null
)
returns public.wallet_transactions
language plpgsql
security definer
set search_path = public
as $$
declare
  v_wallet public.wallets;
  v_new_balance bigint;
  v_tx public.wallet_transactions;
  v_ref text;
begin
  if p_amount <= 0 then
    raise exception 'INVALID_AMOUNT';
  end if;

  select * into v_wallet from public.wallets where user_id = p_user_id for update;
  if not found then
    insert into public.wallets (user_id, balance) values (p_user_id, 0)
      returning * into v_wallet;
  end if;

  v_new_balance := v_wallet.balance + p_amount;

  update public.wallets set balance = v_new_balance where id = v_wallet.id;

  v_ref := 'tx_' || encode(gen_random_bytes(12), 'hex');

  insert into public.wallet_transactions
    (wallet_id, user_id, type, amount, balance_after, reference, status, description, counterparty_user_id)
  values
    (v_wallet.id, p_user_id, p_type, p_amount, v_new_balance, v_ref, 'completed', p_description, p_counterparty)
  returning * into v_tx;

  return v_tx;
end;
$$;

-- 7. Core: debit (subtract PN Credits), fails if insufficient
create or replace function public.wallet_debit(
  p_user_id uuid,
  p_amount bigint,
  p_type text,
  p_description text,
  p_counterparty uuid default null
)
returns public.wallet_transactions
language plpgsql
security definer
set search_path = public
as $$
declare
  v_wallet public.wallets;
  v_new_balance bigint;
  v_tx public.wallet_transactions;
  v_ref text;
begin
  if p_amount <= 0 then
    raise exception 'INVALID_AMOUNT';
  end if;

  select * into v_wallet from public.wallets where user_id = p_user_id for update;
  if not found then
    raise exception 'WALLET_NOT_FOUND';
  end if;

  if v_wallet.balance < p_amount then
    raise exception 'INSUFFICIENT_FUNDS';
  end if;

  v_new_balance := v_wallet.balance - p_amount;

  update public.wallets set balance = v_new_balance where id = v_wallet.id;

  v_ref := 'tx_' || encode(gen_random_bytes(12), 'hex');

  insert into public.wallet_transactions
    (wallet_id, user_id, type, amount, balance_after, reference, status, description, counterparty_user_id)
  values
    (v_wallet.id, p_user_id, p_type, p_amount, v_new_balance, v_ref, 'completed', p_description, p_counterparty)
  returning * into v_tx;

  return v_tx;
end;
$$;

-- 8. Atomic transfer between two users
create or replace function public.transfer_credits(
  p_from_user uuid,
  p_to_user uuid,
  p_amount bigint,
  p_description text default 'Demo transfer'
)
returns public.wallet_transactions
language plpgsql
security definer
set search_path = public
as $$
declare
  v_out public.wallet_transactions;
  v_in public.wallet_transactions;
begin
  if p_from_user = p_to_user then
    raise exception 'SELF_TRANSFER_NOT_ALLOWED';
  end if;

  if p_amount <= 0 then
    raise exception 'INVALID_AMOUNT';
  end if;

  -- Debit sender
  v_out := public.wallet_debit(p_from_user, p_amount, 'transfer_out', p_description, p_to_user);

  -- Credit recipient
  v_in := public.wallet_credit(p_to_user, p_amount, 'transfer_in', p_description, p_from_user);

  return v_out;
end;
$$;

-- 9. RPC wrappers called from client (auth.uid() enforced)
create or replace function public.rpc_demo_claim(p_amount bigint default 1000)
returns public.wallet_transactions
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
begin
  if v_uid is null then raise exception 'UNAUTHENTICATED'; end if;
  return public.wallet_credit(v_uid, p_amount, 'credit', 'Demo starter credit', null);
end;
$$;

create or replace function public.rpc_transfer(p_to_user uuid, p_amount bigint, p_description text default 'Demo transfer')
returns public.wallet_transactions
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
begin
  if v_uid is null then raise exception 'UNAUTHENTICATED'; end if;
  return public.transfer_credits(v_uid, p_to_user, p_amount, p_description);
end;
$$;

grant execute on function public.rpc_demo_claim(bigint) to authenticated;
grant execute on function public.rpc_transfer(uuid, bigint, text) to authenticated;
