-- =====================================================
-- Paynora Phase 3/4 fix: pgcrypto + search_path
-- =====================================================

-- 1. Enable pgcrypto
create extension if not exists pgcrypto with schema extensions;

-- 2. Update search_path for all SECURITY DEFINER functions that use gen_random_bytes
--    (so they can find extensions.gen_random_bytes)

alter function public.wallet_credit(uuid, bigint, text, text, uuid)
  set search_path = public, extensions;

alter function public.wallet_debit(uuid, bigint, text, text, uuid)
  set search_path = public, extensions;

alter function public.transfer_credits(uuid, uuid, bigint, text)
  set search_path = public, extensions;

alter function public.rpc_demo_claim(bigint)
  set search_path = public, extensions;

alter function public.rpc_transfer(uuid, bigint, text)
  set search_path = public, extensions;

alter function public.rpc_create_api_key(uuid, text)
  set search_path = public, extensions;

alter function public.rpc_create_payment_request(uuid, bigint, text, int)
  set search_path = public, extensions;

-- 3. Also fix the helper functions that don't use pgcrypto but might be called from above
alter function public.is_merchant_member(uuid)
  set search_path = public, extensions;

alter function public.rpc_create_merchant(text, text, text, text)
  set search_path = public, extensions;

alter function public.rpc_list_merchants()
  set search_path = public, extensions;

alter function public.rpc_revoke_api_key(uuid)
  set search_path = public, extensions;

alter function public.rpc_cancel_payment_request(uuid)
  set search_path = public, extensions;
