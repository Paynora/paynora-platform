import { FormEvent, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Card from '../../components/Card';
import { useMerchants } from '../../features/merchants/useMerchants';
import { createMerchant, deleteMerchant } from '../../features/merchants/merchantApi';

export default function Merchants() {
  const { merchants, loading, refresh } = useMerchants();
  const navigate = useNavigate();
  const [showForm, setShowForm] = useState(false);
  const [name, setName] = useState('');
  const [slug, setSlug] = useState('');
  const [description, setDescription] = useState('');
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setMsg(null);
    setBusy(true);
    const { data, error } = await createMerchant(name, slug, description);
    setBusy(false);
    if (error) return setMsg(error.message);
    setShowForm(false);
    setName('');
    setSlug('');
    setDescription('');
    await refresh();
    if (data) navigate(`/dashboard/merchants/${data.id}`);
  }

  async function onDelete(id: string) {
    if (
      !confirm(
        'Delete this merchant? All its API keys and payment requests will be deleted.'
      )
    )
      return;
    setMsg(null);
    setBusy(true);
    const { error } = await deleteMerchant(id);
    setBusy(false);
    if (error) return setMsg(error.message);
    await refresh();
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-white">Merchants</h1>
        <button
          onClick={() => setShowForm(!showForm)}
          className="rounded-lg bg-gradient-to-r from-ice-500 to-cyan-500 px-4 py-2 text-sm font-semibold text-white"
        >
          {showForm ? 'Cancel' : 'New merchant'}
        </button>
      </div>

      {showForm && (
        <Card className="max-w-xl">
          <h2 className="mb-3 text-lg font-semibold text-white">Create merchant</h2>
          <form onSubmit={onSubmit} className="space-y-3">
            <input
              placeholder="Merchant name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              className="w-full rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-white outline-none focus:border-cyan-400"
            />
            <input
              placeholder="slug (lowercase, hyphens, e.g. acme-store)"
              value={slug}
              onChange={(e) =>
                setSlug(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ''))
              }
              required
              className="w-full rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-white outline-none focus:border-cyan-400"
            />
            <input
              placeholder="Description (optional)"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-white outline-none focus:border-cyan-400"
            />
            {msg && <p className="text-sm text-red-400">{msg}</p>}
            <button
              type="submit"
              disabled={busy}
              className="rounded-lg bg-gradient-to-r from-ice-500 to-cyan-500 px-4 py-2 text-sm font-semibold text-white disabled:opacity-50"
            >
              {busy ? 'Creating…' : 'Create merchant'}
            </button>
          </form>
        </Card>
      )}

      <Card>
        {loading ? (
          <p className="text-sm text-white/60">Loading…</p>
        ) : merchants.length === 0 ? (
          <p className="text-sm text-white/60">
            You have no merchants yet. Create your first merchant above.
          </p>
        ) : (
          <ul className="divide-y divide-white/10">
            {merchants.map((m) => (
              <li key={m.id} className="flex items-center justify-between gap-3 py-3">
                <div>
                  <p className="font-semibold text-white">{m.name}</p>
                  <p className="text-xs text-white/50">
                    /{m.slug} · {m.status}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <Link
                    to={`/dashboard/merchants/${m.id}`}
                    className="rounded-lg border border-white/20 px-3 py-1.5 text-sm text-white hover:bg-white/10"
                  >
                    Open
                  </Link>
                  <button
                    onClick={() => onDelete(m.id)}
                    disabled={busy}
                    className="rounded-lg border border-red-400/40 px-3 py-1.5 text-sm text-red-300 hover:bg-red-500/10 disabled:opacity-50"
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
