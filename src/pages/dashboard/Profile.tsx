import { useEffect, useState } from 'react';
import Card from '../../components/Card';
import { useAuth } from '../../features/auth/useAuth';
import { supabase } from '../../lib/supabase';

export default function Profile() {
  const { user, profile, refreshProfile } = useAuth();
  const [fullName, setFullName] = useState('');
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  useEffect(() => {
    setFullName(profile?.full_name ?? '');
  }, [profile]);

  async function onSave() {
    if (!user) return;
    setMsg(null);
    setBusy(true);
    const { error } = await supabase
      .from('profiles')
      .update({ full_name: fullName })
      .eq('id', user.id);
    setBusy(false);
    if (error) return setMsg(error.message);
    setMsg('Profile updated');
    await refreshProfile();
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-white">Profile</h1>

      <Card className="max-w-xl">
        <div className="space-y-4">
          <div>
            <label className="mb-1 block text-sm text-white/70">Full name</label>
            <input
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="w-full rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-white outline-none focus:border-cyan-400"
            />
          </div>
          <div>
            <label className="mb-1 block text-sm text-white/70">Email</label>
            <input
              value={profile?.email ?? user?.email ?? ''}
              readOnly
              className="w-full rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-white/50 outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block text-sm text-white/70">User ID</label>
            <input
              value={user?.id ?? ''}
              readOnly
              className="w-full rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-xs text-white/50 outline-none"
            />
          </div>
          <button
            onClick={onSave}
            disabled={busy}
            className="rounded-lg bg-gradient-to-r from-ice-500 to-cyan-500 px-4 py-2 text-sm font-semibold text-white disabled:opacity-50"
          >
            {busy ? 'Saving…' : 'Save'}
          </button>
          {msg && <p className="text-sm text-cyan-400">{msg}</p>}
        </div>
      </Card>
    </div>
  );
}
