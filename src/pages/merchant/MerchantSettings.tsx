import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import Card from '../../components/Card';
import { supabase } from '../../lib/supabase';
import { Merchant } from '../../features/merchants/merchantApi';

export default function MerchantSettings() {
  const { merchantId } = useParams();
  const [merchant, setMerchant] = useState<Merchant | null>(null);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [website, setWebsite] = useState('');
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!merchantId) return;
    supabase
      .from('merchants')
      .select('*')
      .eq('id', merchantId)
      .maybeSingle()
      .then(({ data }) => {
        const m = (data as Merchant) ?? null;
        setMerchant(m);
        setName(m?.name ?? '');
        setDescription(m?.description ?? '');
        setWebsite(m?.website ?? '');
      });
  }, [merchantId]);

  async function onSave() {
    if (!merchantId) return;
    setMsg(null);
    setBusy(true);
    const { error } = await supabase
      .from('merchants')
      .update({ name, description, website })
      .eq('id', merchantId);
    setBusy(false);
    if (error) return setMsg(error.message);
    setMsg('Saved');
  }

  if (!merchant) {
    return <p className="text-sm text-white/60">Loading…</p>;
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-white">Merchant Settings</h1>
      <Card className="max-w-xl">
        <div className="space-y-3">
          <div>
            <label className="mb-1 block text-sm text-white/70">Name</label>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-white outline-none focus:border-cyan-400"
            />
          </div>
          <div>
            <label className="mb-1 block text-sm text-white/70">Description</label>
            <input
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-white outline-none focus:border-cyan-400"
            />
          </div>
          <div>
            <label className="mb-1 block text-sm text-white/70">Website</label>
            <input
              value={website}
              onChange={(e) => setWebsite(e.target.value)}
              className="w-full rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-white outline-none focus:border-cyan-400"
            />
          </div>
          {msg && <p className="text-sm text-cyan-400">{msg}</p>}
          <button
            onClick={onSave}
            disabled={busy}
            className="rounded-lg bg-gradient-to-r from-ice-500 to-cyan-500 px-4 py-2 text-sm font-semibold text-white disabled:opacity-50"
          >
            {busy ? 'Saving…' : 'Save'}
          </button>
        </div>
      </Card>
    </div>
  );
}
