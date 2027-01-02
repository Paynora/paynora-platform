// Supabase Edge Function: Paynora webhook dispatcher
import { serve } from 'https://deno.land/std@0.224.0/http/server.ts';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.45.4';

const SUPABASE_URL = Deno.env.get('SUPABASE_URL')!;
const SERVICE_ROLE = Deno.env.get('SERVICE_ROLE_KEY')!;

const supabase = createClient(SUPABASE_URL, SERVICE_ROLE, {
  auth: { persistSession: false },
});

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

async function sign(secret: string, payload: string): Promise<string> {
  const key = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  );
  const sig = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(payload));
  return Array.from(new Uint8Array(sig))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

async function deliver(
  endpoint: { id: string; merchant_id: string; url: string; secret: string },
  eventType: string,
  payload: unknown
): Promise<{
  delivered: boolean;
  status?: number;
  body?: string;
  error?: string;
}> {
  const eventId = crypto.randomUUID();
  const body = JSON.stringify({
    id: eventId,
    type: eventType,
    created_at: new Date().toISOString(),
    data: payload,
  });

  const signature = await sign(endpoint.secret, body);

  try {
    const res = await fetch(endpoint.url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Paynora-Signature': signature,
        'X-Paynora-Event': eventType,
        'X-Paynora-Event-Id': eventId,
      },
      body,
    });

    const text = await res.text();

    await supabase.from('webhook_deliveries').insert({
      endpoint_id: endpoint.id,
      merchant_id: endpoint.merchant_id,
      event_id: eventId,
      event_type: eventType,
      payload,
      status_code: res.status,
      response_body: text.substring(0, 2000),
      delivered: res.ok,
    });

    return { delivered: res.ok, status: res.status, body: text };
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e);
    await supabase.from('webhook_deliveries').insert({
      endpoint_id: endpoint.id,
      merchant_id: endpoint.merchant_id,
      event_id: eventId,
      event_type: eventType,
      payload,
      error_message: msg,
      delivered: false,
    });
    return { delivered: false, error: msg };
  }
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const body = await req.json();
    const { merchant_id, event_type, data } = body;

    if (!merchant_id || !event_type) {
      return new Response(
        JSON.stringify({ ok: false, error: { code: 'invalid', message: 'merchant_id and event_type required' } }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const { data: endpoints, error } = await supabase
      .from('webhook_endpoints')
      .select('id, merchant_id, url, secret')
      .eq('merchant_id', merchant_id)
      .eq('enabled', true)
      .contains('events', [event_type]);

    if (error) {
      return new Response(
        JSON.stringify({ ok: false, error: { code: 'db_error', message: error.message } }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const results = [];
    for (const ep of endpoints ?? []) {
      const r = await deliver(ep, event_type, data);
      results.push({ endpoint_id: ep.id, ...r });
    }

    return new Response(
      JSON.stringify({ ok: true, data: { delivered: results.length, results } }),
      { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e);
    return new Response(
      JSON.stringify({ ok: false, error: { code: 'server_error', message: msg } }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
