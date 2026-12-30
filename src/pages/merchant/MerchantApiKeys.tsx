import { FormEvent, useCallback, useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import Card from '../../components/Card';
import {
  createApiKey,
  listApiKeys,
  revokeApiKey,
  deleteApiKey,
  ApiKey,
} from '../../features/merchants/merchantApi';

export default function MerchantApiKeys() {
  const { merchantId } = useParams();
  const [items, setItems] = useState<ApiKey[]>([]);
  const [loading, setLoading] = useState(true);
  const [name, setName] = useState('Default key');
  const [busy, setBusy] = useState(false);
  const [newKey, setNewKey] = useState<string | null>(null);
  const [msg, setMsg] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    if (!merchantId) return;
    setLoading(true);
    const { data } = await listApiKeys(merchantId);
    setItems(data);
    setLoading(false);
  }, [merchantId]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  async function onCreate(e: FormEvent) {
    e.preventDefault();
    if (!merchantId) return;
    setMsg(null);
    setBusy(true);
    const { data, error } = await createApiKey(merchantId, name);
    setBusy(false);
    if (error) return setMsg(error.message);
    if (data) setNewKey(data.api_key);
    setName('Default key');
    await refresh();
  }

  async function onRevoke(id: string) {
    if (!confirm('Revoke this API key? It will stop working immediately.')) return;
    setBusy(true);
    const { error } = await revokeApiKey(id);
    setBusy(false);
    if (error) return setMsg(error.message);
    await refresh();
  }

  async function onDelete(id: string) {
    if (!confirm('Permanently delete this API key? This cannot be undone.')) return;
    setBusy(true);
    const { error } = await deleteApiKey(id);
    setBusy(false);
    if (error) return setMsg(error.message);
    await refresh();
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-white">API Keys</h1>

      {newKey && (
        <Card className="border-cyan-400/40">
          <p className="mb-2 text-sm text-cyan-300">
            Save this key now — it will not be shown again:
          </p>
          <code className="block break-all rounded-lg bg-black/40 p-3 text-xs text-cyan-200">
            {newKey}
          </code>
          <button
            onClick={() => setNewKey(null)}
            className="mt-3 rounded-lg border border-white/20 px-3 py-1.5 text-sm text-white"
          >
            I've saved it
          </button>
        </Card>
      )}

      <Card className="max-w-xl">
        <h2 className="mb-3 text-lg font-semibold text-white">Create API key</h2>
        <form onSubmit={onCreate} className="space-y-3">
          <input
            placeholder="Key name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-white outline-none focus:border-cyan-400"
          />
          {msg && <p className="text-sm text-red-400">{msg}</p>}
          <button
            type="submit"
            disabled={busy}
            className="rounded-lg bg-gradient-to-r from-ice-500 to-cyan-500 px-4 py-2 text-sm font-semibold text-white disabled:opacity-50"
          >
            {busy ? 'Creating…' : 'Create key'}
          </button>
        </form>
      </Card>

      <Card>
        {loading ? (
          <p className="text-sm text-white/60">Loading…</p>
        ) : items.length === 0 ? (
          <p className="text-sm text-white/60">No API keys yet.</p>
        ) : (
          <ul className="divide-y divide-white/10">
            {items.map((k) => (
              <li key={k.id} className="flex items-center justify-between gap-3 py-3 text-sm">
                <div>
                  <p className="text-white/90">
                    {k.name} <span className="text-white/40">({k.key_prefix}…)</span>
                  </p>
                  <p className="text-xs text-white/40">
                    Created {new Date(k.created_at).toLocaleString()}
                    {k.revoked_at && ' · revoked'}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  {!k.revoked_at && (
                    <button
                      onClick={() => onRevoke(k.id)}
                      disabled={busy}
                      className="rounded-lg border border-yellow-400/40 px-3 py-1 text-xs text-yellow-300 hover:bg-yellow-500/10 disabled:opacity-50"
                    >
                      Revoke
                    </button>
                  )}
                  <button
                    onClick={() => onDelete(k.id)}
                    disabled={busy}
                    className="rounded-lg border border-red-400/40 px-3 py-1 text-xs text-red-300 hover:bg-red-500/10 disabled:opacity-50"
                  >
                    Delete
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  );
}
