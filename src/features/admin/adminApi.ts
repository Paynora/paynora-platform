import { supabase } from '../../lib/supabase';

export interface AdminUserRow {
  user_id: string;
  email: string;
  full_name: string;
  role: 'user' | 'admin';
  balance: number;
  created_at: string;
}

export interface AdminTransactionRow {
  id: string;
  wallet_id: string;
  user_id: string;
  type: string;
  amount: number;
  balance_after: number;
  reference: string;
  status: string;
  description: string | null;
  counterparty_user_id: string | null;
  created_at: string;
}

export async function adminListUsers() {
  const { data, error } = await supabase.rpc('rpc_admin_list_users');
  return { data: (data ?? []) as AdminUserRow[], error };
}

export async function adminListTransactions() {
  const { data, error } = await supabase.rpc('rpc_admin_list_transactions');
  return { data: (data ?? []) as AdminTransactionRow[], error };
}

export async function adminGrantCredits(
  userId: string,
  amount: number,
  description = 'Admin grant'
) {
  const { data, error } = await supabase.rpc('rpc_admin_grant_credits', {
    p_user_id: userId,
    p_amount: amount,
    p_description: description,
  });
  return { data, error };
}
