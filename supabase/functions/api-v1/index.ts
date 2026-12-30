// Supabase Edge Function: Paynora API v1
// Deno runtime

import { serve } from 'https://deno.land/std@0.224.0/http/server.ts';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.45.4';

const SUPABASE_URL = Deno.env.get('SUPABASE_URL')!;
const SERVICE_ROLE = Deno.env.get('SERVICE_ROLE_KEY')!;

const supabase = createClient(SUPABASE_URL, SERVICE_ROLE, {
  auth: { persistSession: false },
});

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers':
    'authorization, x-client-info, apikey, content-type, idempotency-key',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
};

function json(data: unknown, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  });
}

function err(code: string, message: string, status = 400) {
  return json({ ok: false, error: { code, message } }, status);
}

async function sha256Hex(input: string) {
  const buf = await crypto.subtle.digest(
    'SHA-256',
    new TextEncoder().encode(input)
  );
  return Array.from(new Uint8Array(buf))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

async function authenticate(req: Request) {
  const auth = req.headers.get('Authorization') || '';
  const m = auth.match(/^Bearer\s+(.+)$/i);
  if (!m) {
    console.log('AUTH: missing header');
    return { error: 'missing_auth' };
  }

  const raw = m[1].trim();
  console.log('AUTH: raw key prefix =', raw.substring(0, 16) + '...');

  if (!raw.startsWith('pn_live_')) {
    console.log('AUTH: invalid format');
    return { error: 'invalid_format' };
  }

  const hash = await sha256Hex(raw);
  console.log('AUTH: computed hash =', hash);

  const { data, error } = await supabase.rpc('verify_api_key', {
    p_hash: hash,
  });

  console.log('AUTH: verify result =', JSON.stringify({ data, error }));

  if (error) return { error: 'db_error' };
  if (!data || data.length === 0) return { error: 'invalid_key' };

  return {
    keyId: data[0].key_id as string,
    merchantId: data[0].merchant_id as string,
  };
}

async function checkRate(keyId: string) {
  const { data, error } = await supabase.rpc('check_rate_limit', {
    p_key_id: keyId,
    p_limit: 100,
  });
  if (error) {
    console.log('RATE LIMIT error:', error.message);
    return true;
  }
  return Boolean(data);
}

async function logRequest(
  merchantId: string | null,
  keyId: string | null,
  req: Request,
  status: number,
  errorMsg?: string,
  startMs?: number
) {
  const url = new URL(req.url);
  const { error } = await supabase.from('api_requests').insert({
    merchant_id: merchantId,
    api_key_id: keyId,
    method: req.method,
    path: url.pathname,
    status_code: status,
    duration_ms: startMs ? Date.now() - startMs : null,
    ip: req.headers.get('x-forwarded-for') ?? null,
    user_agent: req.headers.get('user-agent') ?? null,
    error_message: errorMsg ?? null,
  });
  if (error) console.log('LOG REQUEST error:', error.message);
}

function normalizePath(rawPathname: string) {
  let p = rawPathname;
  p = p.replace(/^\/functions\/v1/, '');
  p = p.replace(/^\/api-v1/, '');
  p = p.replace(/^\/api-v1/, '');
  if (!p.startsWith('/')) p = '/' + p;
  if (p.length > 1 && p.endsWith('/')) p = p.slice(0, -1);
  return p || '/';
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  const start = Date.now();
  const url = new URL(req.url);
  const path = normalizePath(url.pathname);

  console.log('REQUEST:', req.method, url.pathname, '→', path);

  try {
    // Authenticate
    const auth = await authenticate(req);
    if ('error' in auth) {
      await logRequest(null, null, req, 401, auth.error, start);
      return err('unauthorized', 'Invalid or missing API key', 401);
    }

    const { keyId, merchantId } = auth;
    console.log('AUTH OK:', { keyId, merchantId });

    // Rate limit
    const ok = await checkRate(keyId);
    if (!ok) {
      await logRequest(merchantId, keyId, req, 429, 'rate_limited', start);
      return err('rate_limited', 'Too many requests', 429);
    }

    // GET /me
    if (req.method === 'GET' && path === '/me') {
      const { data, error } = await supabase
        .from('merchants')
        .select('id, name, slug, status, created_at')
        .eq('id', merchantId)
        .maybeSingle();

      console.log('MERCHANT QUERY:', JSON.stringify({ data, error, merchantId }));

      if (error || !data) {
        await logRequest(merchantId, keyId, req, 404, 'merchant_not_found', start);
        return err('not_found', 'Merchant not found', 404);
      }

      await logRequest(merchantId, keyId, req, 200, undefined, start);
      return json({ ok: true, data });
    }

    // POST /payment-requests
    if (req.method === 'POST' && path === '/payment-requests') {
      const idemKey = req.headers.get('Idempotency-Key');
      if (idemKey) {
        const { data: existing } = await supabase
          .from('idempotency_keys')
          .select('response, status_code')
          .eq('merchant_id', merchantId)
          .eq('key', idemKey)
          .maybeSingle();

        if (existing) {
          await logRequest(
            merchantId,
            keyId,
            req,
            existing.status_code,
            'idempotent_hit',
            start
          );
          return new Response(JSON.stringify(existing.response), {
            status: existing.status_code,
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          });
        }
      }

      const body = await req.json().catch(() => null);
      if (
        !body ||
        typeof body.amount !== 'number' ||
        !Number.isFinite(body.amount) ||
        body.amount <= 0
      ) {
        await logRequest(merchantId, keyId, req, 400, 'invalid_amount', start);
        return err('invalid_request', 'amount must be a positive number', 400);
      }

      const amount = Math.floor(body.amount);
      const description =
        typeof body.description === 'string' ? body.description : null;

      const { data, error } = await supabase.rpc(
        'rpc_create_payment_request_service',
        {
          p_merchant_id: merchantId,
          p_amount: amount,
          p_description: description,
          p_expires_in_minutes: 30,
        }
      );

      if (error || !data) {
        console.log('CREATE PR ERROR:', JSON.stringify(error));
        await logRequest(merchantId, keyId, req, 500, error?.message, start);
        return err(
          'server_error',
          error?.message ?? 'Failed to create payment request',
          500
        );
      }

      const response = { ok: true, data };

      if (idemKey) {
        await supabase.from('idempotency_keys').insert({
          merchant_id: merchantId,
          key: idemKey,
          response,
          status_code: 201,
        });
      }

      await logRequest(merchantId, keyId, req, 201, undefined, start);
      return json(response, 201);
    }

    // GET /payment-requests
    if (req.method === 'GET' && path === '/payment-requests') {
      const { data, error } = await supabase
        .from('payment_requests')
        .select('*')
        .eq('merchant_id', merchantId)
        .order('created_at', { ascending: false })
        .limit(50);

      if (error) {
        console.log('LIST PR ERROR:', JSON.stringify(error));
        await logRequest(merchantId, keyId, req, 500, error.message, start);
        return err('server_error', error.message, 500);
      }

      await logRequest(merchantId, keyId, req, 200, undefined, start);
      return json({ ok: true, data });
    }

    // GET /payment-requests/:id
    const m = path.match(/^\/payment-requests\/([0-9a-fA-F-]+)$/);
    if (req.method === 'GET' && m) {
      const { data, error } = await supabase
        .from('payment_requests')
        .select('*')
        .eq('id', m[1])
        .eq('merchant_id', merchantId)
        .maybeSingle();

      if (error || !data) {
        await logRequest(merchantId, keyId, req, 404, 'not_found', start);
        return err('not_found', 'Payment request not found', 404);
      }

      await logRequest(merchantId, keyId, req, 200, undefined, start);
      return json({ ok: true, data });
    }

    await logRequest(merchantId, keyId, req, 404, `unknown_route:${path}`, start);
    return err('not_found', `Route not found: ${path}`, 404);
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e);
    console.log('UNHANDLED:', msg);
    await logRequest(null, null, req, 500, msg, start);
    return err('server_error', msg, 500);
  }
});
