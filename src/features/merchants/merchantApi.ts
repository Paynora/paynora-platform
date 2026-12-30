import { supabase } from '../../lib/supabase';

export interface Merchant {
  id: string;
  owner_id: string;
  name: string;
  slug: string;
  description: string | null;
  website: string | null;
  status: 'active' | 'suspended';
  created_at: string;
  updated_at: string;
}

export interface ApiKey {
  id: string;
  merchant_id: string;
  name: string;
  key_prefix: string;
  last_used_at: string | null;
  revoked_at: string | null;
  created_at: string;
}

export interface PaymentRequest {
  id: string;
  merchant_id: string;
  amount: number;
  currency: string;
  description: string | null;
  status: 'pending' | 'completed' | 'cancelled' | 'expired';
  reference: string;
  checkout_token: string;
  expires_at: string | null;
  created_at: string;
  updated_at: string;
}

export async function listMerchants() {
  const { data, error } = await supabase.rpc('rpc_list_merchants');
  return { data: (data ?? []) as Merchant[], error };
}

export async function createMerchant(
  name: string,
  slug: string,
  description?: string,
  website?: string
) {
  const { data, error } = await supabase.rpc('rpc_create_merchant', {
    p_name: name,
    p_slug: slug,
    p_description: description ?? null,
    p_website: website ?? null,
  });
  return { data: data as Merchant | null, error };
}

export async function deleteMerchant(merchantId: string) {
  return supabase.rpc('rpc_delete_merchant', { p_merchant_id: merchantId });
}

export async function listApiKeys(merchantId: string) {
  const { data, error } = await supabase
    .from('api_keys')
    .select('*')
    .eq('merchant_id', merchantId)
    .order('created_at', { ascending: false });
  return { data: (data ?? []) as ApiKey[], error };
}

export async function createApiKey(merchantId: string, name: string) {
  const { data, error } = await supabase.rpc('rpc_create_api_key', {
    p_merchant_id: merchantId,
    p_name: name,
  });
  return {
    data: (data?.[0] ?? null) as {
      id: string;
      name: string;
      key_prefix: string;
      api_key: string;
    } | null,
    error,
  };
}

export async function revokeApiKey(keyId: string) {
  return supabase.rpc('rpc_revoke_api_key', { p_key_id: keyId });
}

export async function deleteApiKey(keyId: string) {
  return supabase.rpc('rpc_delete_api_key', { p_key_id: keyId });
}

export async function listPaymentRequests(merchantId: string) {
  const { data, error } = await supabase
    .from('payment_requests')
    .select('*')
    .eq('merchant_id', merchantId)
    .order('created_at', { ascending: false });
  return { data: (data ?? []) as PaymentRequest[], error };
}

export async function createPaymentRequest(
  merchantId: string,
  amount: number,
  description?: string,
  expiresInMinutes = 30
) {
  const { data, error } = await supabase.rpc('rpc_create_payment_request', {
    p_merchant_id: merchantId,
    p_amount: amount,
    p_description: description ?? null,
    p_expires_in_minutes: expiresInMinutes,
  });
  return { data: data as PaymentRequest | null, error };
}

export async function cancelPaymentRequest(id: string) {
  return supabase.rpc('rpc_cancel_payment_request', { p_pr_id: id });
}
