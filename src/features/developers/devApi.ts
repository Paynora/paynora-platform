import { supabase } from '../../lib/supabase';

export interface ApiRequestRow {
  id: string;
  merchant_id: string | null;
  api_key_id: string | null;
  method: string;
  path: string;
  status_code: number;
  duration_ms: number | null;
  created_at: string;
  error_message: string | null;
}

export async function listApiRequests(merchantId: string, limit = 50) {
  const { data, error } = await supabase
    .from('api_requests')
    .select('*')
    .eq('merchant_id', merchantId)
    .order('created_at', { ascending: false })
    .limit(limit);
  return { data: (data ?? []) as ApiRequestRow[], error };
}