import { FormEvent, useCallback, useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import Card from '../../components/Card';
import {
  createWebhookEndpoint,
  deleteWebhookEndpoint,
  listWebhookDeliveries,
  listWebhookEndpoints,
  updateWebhookEndpoint,
  WebhookDelivery,
  WebhookEndpoint,
} from '../../features/webhooks/webhookApi';

const EVENTS = [
  'payment_request.created',
  'payment_request.completed',
  'payment_request.cancelled',
  'payment_request.expired',
];

export default function MerchantWebhooks() {
  const { merchantId } = useParams();
  const [endpoints, setEndpoints] = useState<WebhookEndpoint[]>([]);
  const [deliveries, setDeliveries] = useState<WebhookDelivery[]>([]);
  const [loading, setLoading] = useState(true);
  const [url, setUrl] = useState('');
  const [events, setEvents] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    if (!merchantId) return;
    setLoading(true);
    const [e, d] = await Promise.all([
      listWebhookEndpoints(merchantId),
      listWebhookDeliveries(merchantId),
    ]);
    setEndpoints(e.data);
    setDeliveries(d.data);
    setLoading(false);
  }, [merchantId]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  function toggleEvent(ev: string) {
    setEvents((prev) =>
      prev.includes(ev) ? prev.filter((x) => x !== ev) : [...prev, ev]
    );
  }

  async function onCreate(e: FormEvent) {
    e.preventDefault();
    if (!merchantId) return;
    setMsg(null);
    if (!url) return setMsg('Enter URL');
    if (events.length === 0) return setMsg('Select at least one event');

    setBusy(true);
    const { error } = await createWebhookEndpoint(merchantId, url, events);
    setBusy(false);
    if (error) return setMsg(error.message);
    setUrl('');
    setEvents([]);
    await refresh();
  }

  async function onToggle(ep: WebhookEndpoint) {
    setBusy(true);
    const { error } = await updateWebhookEndpoint(ep.id, { enabled: !ep.enabled });
    setBusy(false);
    if (error) return setMsg(error.message);
    await refresh();
  }

  async function onDelete(id: string) {
    if (!confirm('Delete this webhook endpoint?')) return;
    setBusy(true);
    const { error } = await deleteWebhookEndpoint(id);
    setBusy(false);
    if (error) return setMsg(error.message);
    await refresh();
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-white">Webhooks</h1>

      <Card className="max-w-2xl">
        <h2 className="mb-3 text-lg font-semibold text-white">Add endpoint</h2>
        <form onSubmit={onCreate} className="space-y-3">
          <input
            placeholder="https://your-app.com/webhooks"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            className="w-full rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-white outline-none focus:border-cyan-400"
          />
          <div className="flex flex-wrap gap-2">
            {EVENTS.map((ev) => (
              <button
                type="button"
                key={ev}
                onClick={() => toggleEvent(ev)}
                className={`rounded-lg border px-3 py-1 text-xs ${
                  events.includes(ev)
                    ? 'border-cyan-400 bg-cyan-400/10 text-cyan-300'
                    : 'border-white/20 text-white/70'
                }`}
              >
                {ev}
              </button>
            ))}
          </div>
          {msg && <p className="text-sm text-red-400">{msg}</p>}
          <button
            type="submit"
            disabled={busy}
            className="rounded-lg bg-gradient-to-r from-ice-500 to-cyan-500 px-4 py-2 text-sm font-semibold text-white disabled:opacity-50"
          >
            {busy ? 'Saving…' : 'Add endpoint'}
          </button>
        </form>
      </Card>

      <Card>
        <h2 className="mb-3 text-lg font-semibold text-white">Endpoints</h2>
        {loading ? (
          <p className="text-sm text-white/60">Loading…</p>
        ) : endpoints.length === 0 ? (
          <p className="text-sm text-white/60">No endpoints yet.</p>
        ) : (
          <ul className="divide-y divide-white/10">
            {endpoints.map((ep) => (
              <li key={ep.id} className="py-3 text-sm">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <p className="text-white/90 break-all">{ep.url}</p>
                    <p className="text-xs text-white/40">
                      {ep.enabled ? 'enabled' : 'disabled'} · secret: {ep.secret.substring(0, 12)}…
                    </p>
                    <p className="text-xs text-white/40">
                      events: {ep.events.join(', ')}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => onToggle(ep)}
                      disabled={busy}
                      className="rounded-lg border border-white/20 px-3 py-1 text-xs text-white hover:bg-white/10"
                    >
                      {ep.enabled ? 'Disable' : 'Enable'}
                    </button>
                    <button
                      onClick={() => onDelete(ep.id)}
                      disabled={busy}
                      className="rounded-lg border border-red-400/40 px-3 py-1 text-xs text-red-300 hover:bg-red-500/10"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}
      </Card>

      <Card>
        <h2 className="mb-3 text-lg font-semibold text-white">Recent deliveries</h2>
        {loading ? (
          <p className="text-sm text-white/60">Loading…</p>
        ) : deliveries.length === 0 ? (
          <p className="text-sm text-white/60">No deliveries yet.</p>
        ) : (
          <ul className="divide-y divide-white/10">
            {deliveries.slice(0, 20).map((d) => (
              <li key={d.id} className="py-2 text-sm">
                <div className="flex items-center justify-between">
                  <span className="text-white/80">{d.event_type}</span>
                  <span
                    className={
                      d.delivered ? 'text-cyan-400' : 'text-red-400'
                    }
                  >
                    {d.delivered ? `${d.status_code ?? 'ok'}` : `failed`}
                  </span>
                </div>
                <p className="text-xs text-white/40">
                  {new Date(d.created_at).toLocaleString()} · event: {d.event_id}
                </p>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  );
}
