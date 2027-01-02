import { supabase } from '../../lib/supabase';

export interface WebhookEndpoint {
  id: string;
  merchant_id: string;
  url: string;
  secret: string;
  enabled: boolean;
  events: string[];
  created_at: string;
  updated_at: string;
}

export interface WebhookDelivery {
  id: string;
  endpoint_id: string;
  merchant_id: string;
  event_id: string;
  event_type: string;
  payload: unknown;
  status_code: number | null;
  response_body: string | null;
  error_message: string | null;
  attempt: number;
  delivered: boolean;
  created_at: string;
}

export async function listWebhookEndpoints(merchantId: string) {
  const { data, error } = await supabase
    .from('webhook_endpoints')
    .select('*')
    .eq('merchant_id', merchantId)
    .order('created_at', { ascending: false });
  return { data: (data ?? []) as WebhookEndpoint[], error };
}

export async function createWebhookEndpoint(
  merchantId: string,
  url: string,
  events: string[]
) {
  const { data, error } = await supabase.rpc('rpc_create_webhook_endpoint', {
    p_merchant_id: merchantId,
    p_url: url,
    p_events: events,
  });
  return { data: data as WebhookEndpoint | null, error };
}

export async function updateWebhookEndpoint(
  endpointId: string,
  patch: { url?: string; enabled?: boolean; events?: string[] }
) {
  const { data, error } = await supabase.rpc('rpc_update_webhook_endpoint', {
    p_endpoint_id: endpointId,
    p_url: patch.url ?? null,
    p_enabled: patch.enabled ?? null,
    p_events: patch.events ?? null,
  });
  return { data: data as WebhookEndpoint | null, error };
}

export async function deleteWebhookEndpoint(endpointId: string) {
  return supabase.rpc('rpc_delete_webhook_endpoint', { p_endpoint_id: endpointId });
}

export async function listWebhookDeliveries(merchantId: string, limit = 50) {
  const { data, error } = await supabase
    .from('webhook_deliveries')
    .select('*')
    .eq('merchant_id', merchantId)
    .order('created_at', { ascending: false })
    .limit(limit);
  return { data: (data ?? []) as WebhookDelivery[], error };
}
