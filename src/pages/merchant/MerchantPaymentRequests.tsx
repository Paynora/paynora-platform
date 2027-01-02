import { FormEvent, useCallback, useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import Card from '../../components/Card';
import {
  cancelPaymentRequest,
  createPaymentRequest,
  listPaymentRequests,
  PaymentRequest,
} from '../../features/merchants/merchantApi';

export default function MerchantPaymentRequests() {
  const { merchantId } = useParams();
  const [items, setItems] = useState<PaymentRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [amount, setAmount] = useState('');
  const [description, setDescription] = useState('');
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const [debug, setDebug] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    if (!merchantId) return;
    setLoading(true);
    const { data, error } = await listPaymentRequests(merchantId);
    setLoading(false);
    if (error) setDebug('List error: ' + error.message);
    setItems(data);
  }, [merchantId]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  async function onCreate(e: FormEvent) {
    e.preventDefault();
    if (!merchantId) return;
    setMsg(null);
    setDebug(null);

    const amt = Number(amount);
    if (!Number.isFinite(amt) || amt <= 0) {
      setMsg('Enter valid amount.');
      return;
    }

    setBusy(true);

    const { data, error } = await createPaymentRequest(
      merchantId,
      Math.floor(amt),
      description || undefined
    );

    setBusy(false);

    if (error) {
      // eslint-disable-next-line no-console
      console.error('CREATE PR error:', error);
      setMsg(error.message);
      setDebug(JSON.stringify(error));
      return;
    }

    // eslint-disable-next-line no-console
    console.log('CREATE PR ok:', data);

    setAmount('');
    setDescription('');
    setMsg('Payment request created');
    await refresh();
  }

  async function onCancel(id: string) {
    setBusy(true);
    const { error } = await cancelPaymentRequest(id);
    setBusy(false);
    if (error) {
      setMsg(error.message);
      return;
    }
    await refresh();
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-white">Payment Requests</h1>

      <Card className="max-w-xl">
        <h2 className="mb-3 text-lg font-semibold text-white">Create request</h2>
        <form onSubmit={onCreate} className="space-y-3">
          <input
            type="number"
            min="1"
            placeholder="Amount (PN Credits)"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            required
            className="w-full rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-white outline-none focus:border-cyan-400"
          />
          <input
            placeholder="Description (optional)"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-white outline-none focus:border-cyan-400"
          />
          {msg && <p className="text-sm text-cyan-400">{msg}</p>}
          {debug && <p className="text-xs text-red-400 break-all">debug: {debug}</p>}
          <button
            type="submit"
            disabled={busy}
            className="rounded-lg bg-gradient-to-r from-ice-500 to-cyan-500 px-4 py-2 text-sm font-semibold text-white disabled:opacity-50"
          >
            {busy ? 'Creating…' : 'Create'}
          </button>
        </form>
      </Card>

      <Card>
        {loading ? (
          <p className="text-sm text-white/60">Loading…</p>
        ) : items.length === 0 ? (
          <p className="text-sm text-white/60">No payment requests yet.</p>
        ) : (
          <ul className="divide-y divide-white/10">
            {items.map((p) => (
              <li key={p.id} className="flex items-center justify-between gap-3 py-3 text-sm">
                <div>
                  <p className="text-white/90">
                    {p.amount} PN · {p.status}
                  </p>
                  <p className="text-xs text-white/40">
                    {p.reference} · {new Date(p.created_at).toLocaleString()}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  {p.status === 'pending' && (
                    <>
                      <a
                        href={`/checkout/${p.checkout_token}`}
                        target="_blank"
                        rel="noreferrer"
                        className="rounded-lg border border-cyan-400/40 px-3 py-1 text-xs text-cyan-300 hover:bg-cyan-400/10"
                      >
                        Checkout
                      </a>
                      <button
                        onClick={() => onCancel(p.id)}
                        className="rounded-lg border border-red-400/40 px-3 py-1 text-xs text-red-300 hover:bg-red-500/10"
                      >
                        Cancel
                      </button>
                    </>
                  )}
                </div>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  );
}
