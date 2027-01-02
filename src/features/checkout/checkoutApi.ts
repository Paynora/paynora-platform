import { supabase } from '../../lib/supabase';

export interface CheckoutPaymentRequest {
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

export async function getCheckout(token: string) {
  const { data, error } = await supabase.rpc('rpc_checkout_get', {
    p_token: token,
  });
  return { data: data as CheckoutPaymentRequest | null, error };
}

export async function completeCheckout(token: string) {
  const { data, error } = await supabase.rpc('rpc_checkout_complete', {
    p_token: token,
  });
  return { data: data as CheckoutPaymentRequest | null, error };
}

export async function cancelCheckout(token: string) {
  const { data, error } = await supabase.rpc('rpc_checkout_cancel', {
    p_token: token,
  });
  return { data: data as CheckoutPaymentRequest | null, error };
}
