import { useCallback, useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import Card from '../../components/Card';
import Logo from '../../components/Logo';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../features/auth/useAuth';
import {
  getCheckout,
  completeCheckout,
  cancelCheckout,
  CheckoutPaymentRequest,
} from '../../features/checkout/checkoutApi';

export default function CheckoutPage() {
  const { token } = useParams();
  const { session, loading: authLoading } = useAuth();
  const [pr, setPr] = useState<CheckoutPaymentRequest | null>(null);
  const [merchantName, setMerchantName] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [screen, setScreen] = useState<'pay' | 'success' | 'failed'>('pay');

  const load = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    setError(null);
    const { data, error } = await getCheckout(token);
    setLoading(false);
    if (error || !data) {
      setError(error?.message ?? 'Payment request not found');
      return;
    }
    setPr(data);

    const { data: m } = await supabase
      .from('merchants')
      .select('name')
      .eq('id', data.merchant_id)
      .maybeSingle();
    setMerchantName((m as { name?: string } | null)?.name ?? 'Merchant');
  }, [token]);

  useEffect(() => {
    load();
  }, [load]);

  async function onAccept() {
    if (!token) return;
    setBusy(true);
    setError(null);
    const { error } = await completeCheckout(token);
    setBusy(false);
    if (error) {
      setError(error.message);
      setScreen('failed');
      return;
    }
    setScreen('success');
    await load();
  }

  async function onDecline() {
    if (!token) return;
    setBusy(true);
    setError(null);
    const { error } = await cancelCheckout(token);
    setBusy(false);
    if (error) {
      setError(error.message);
      setScreen('failed');
      return;
    }
    setScreen('failed');
    await load();
  }

  if (authLoading || loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-navy text-white">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-white/20 border-t-cyan-400" />
      </div>
    );
  }

  if (!session) {
    return (
      <div className="mx-auto max-w-md px-4 py-24 text-center">
        <h1 className="text-2xl font-bold text-white">Login required</h1>
        <p className="mt-2 text-white/60">Please log in to complete this payment.</p>
        <a
          href="/login"
          className="mt-6 inline-block rounded-lg bg-ice-500 px-4 py-2 text-white"
        >
          Login
        </a>
      </div>
    );
  }

  if (error || !pr) {
    return (
      <div className="mx-auto max-w-md px-4 py-24 text-center">
        <h1 className="text-2xl font-bold text-white">Checkout unavailable</h1>
        <p className="mt-2 text-white/60">{error ?? 'Payment request not found'}</p>
        <a href="/" className="mt-6 inline-block rounded-lg bg-ice-500 px-4 py-2 text-white">
          Back to home
        </a>
      </div>
    );
  }

  if (screen === 'success') {
    return (
      <div className="mx-auto flex min-h-screen max-w-md flex-col justify-center px-4 py-12">
        <Card className="text-center">
          <div className="mb-4 text-5xl">✅</div>
          <h1 className="text-2xl font-bold text-white">Payment accepted (sandbox)</h1>
          <p className="mt-2 text-sm text-white/70">
            This was a demo — no real money was processed.
          </p>
          <p className="mt-4 text-xs text-white/40">Reference: {pr.reference}</p>
        </Card>
      </div>
    );
  }

  if (screen === 'failed' || pr.status === 'cancelled' || pr.status === 'expired') {
    const reason =
      error?.includes('INSUFFICIENT_FUNDS')
        ? 'Insufficient PN Credits'
        : pr.status === 'cancelled'
          ? 'Payment declined'
          : pr.status === 'expired'
            ? 'Payment expired'
            : 'Payment failed';

    return (
      <div className="mx-auto flex min-h-screen max-w-md flex-col justify-center px-4 py-12">
        <Card className="text-center">
          <div className="mb-4 text-5xl">❌</div>
          <h1 className="text-2xl font-bold text-white">{reason}</h1>
          <p className="mt-2 text-sm text-white/70">
            This was a demo — no real money was processed.
          </p>
          {error && <p className="mt-4 text-xs text-red-400">{error}</p>}
        </Card>
      </div>
    );
  }

  return (
    <div className="mx-auto flex min-h-screen max-w-md flex-col justify-center px-4 py-12">
      <div className="mb-6 flex items-center justify-center">
        <Logo className="h-8 w-auto" />
      </div>

      <Card>
        <div className="mb-6 rounded-lg border border-yellow-400/40 bg-yellow-400/10 p-3 text-center text-xs font-semibold text-yellow-300">
          SANDBOX — DEMO ONLY
        </div>

        <p className="text-sm text-white/60">Paying</p>
        <p className="text-lg font-semibold text-white">{merchantName}</p>

        <p className="mt-6 text-sm text-white/60">Amount</p>
        <p className="mt-1 text-4xl font-bold gradient-text">
          {pr.amount} <span className="text-lg">{pr.currency}</span>
        </p>

        {pr.description && (
          <>
            <p className="mt-6 text-sm text-white/60">Description</p>
            <p className="text-sm text-white">{pr.description}</p>
          </>
        )}

        <p className="mt-6 text-xs text-white/40">Reference: {pr.reference}</p>
        {pr.expires_at && (
          <p className="mt-1 text-xs text-white/40">
            Expires: {new Date(pr.expires_at).toLocaleString()}
          </p>
        )}

        <div className="mt-8 grid grid-cols-2 gap-3">
          <button
            onClick={onDecline}
            disabled={busy}
            className="rounded-lg border border-red-400/40 px-4 py-2 text-sm font-semibold text-red-300 hover:bg-red-500/10 disabled:opacity-50"
          >
            {busy ? '…' : 'Decline'}
          </button>
          <button
            onClick={onAccept}
            disabled={busy}
            className="rounded-lg bg-gradient-to-r from-ice-500 to-cyan-500 px-4 py-2 text-sm font-semibold text-white disabled:opacity-50"
          >
            {busy ? '…' : 'Accept'}
          </button>
        </div>

        {error && <p className="mt-4 text-sm text-red-400">{error}</p>}
      </Card>

      <p className="mt-6 text-center text-xs text-white/40">
        Powered by Paynora · Sandbox only · No real money
      </p>
    </div>
  );
}
