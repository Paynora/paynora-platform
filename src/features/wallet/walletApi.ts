import { supabase } from '../../lib/supabase';

export interface Wallet {
  id: string;
  user_id: string;
  balance: number;
  created_at: string;
  updated_at: string;
}

export interface WalletTransaction {
  id: string;
  wallet_id: string;
  user_id: string;
  type: 'credit' | 'debit' | 'transfer_in' | 'transfer_out' | 'adjustment';
  amount: number;
  balance_after: number;
  reference: string;
  status: string;
  description: string | null;
  counterparty_user_id: string | null;
  created_at: string;
}

export async function ensureWallet(userId: string) {
  const { data, error } = await supabase
    .from('wallets')
    .select('*')
    .eq('user_id', userId)
    .maybeSingle();

  if (data) return { data: data as Wallet, error: null };
  if (error) return { data: null, error };

  const { data: created, error: createErr } = await supabase
    .from('wallets')
    .insert({ user_id: userId, balance: 0 })
    .select('*')
    .maybeSingle();

  return { data: (created as Wallet) ?? null, error: createErr };
}

export async function fetchWallet(userId: string) {
  const { data, error } = await supabase
    .from('wallets')
    .select('*')
    .eq('user_id', userId)
    .maybeSingle();
  return { data: data as Wallet | null, error };
}

export async function fetchTransactions(userId: string, limit = 50) {
  const { data, error } = await supabase
    .from('wallet_transactions')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
    .limit(limit);
  return { data: (data ?? []) as WalletTransaction[], error };
}

export async function claimDemoCredits(amount = 1000) {
  const { data, error } = await supabase.rpc('rpc_demo_claim', {
    p_amount: amount,
  });
  return { data, error };
}

export async function transferCredits(
  toUser: string,
  amount: number,
  description: string
) {
  const { data, error } = await supabase.rpc('rpc_transfer', {
    p_to_user: toUser,
    p_amount: amount,
    p_description: description,
  });
  return { data, error };
}
