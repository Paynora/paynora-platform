import { FormEvent, useCallback, useEffect, useState } from 'react';
import Card from '../../components/Card';
import {
  adminGrantCredits,
  adminListTransactions,
  adminListUsers,
  AdminTransactionRow,
  AdminUserRow,
} from '../../features/admin/adminApi';
import { useAuth } from '../../features/auth/useAuth';

export default function AdminDashboard() {
  const { profile } = useAuth();
  const [users, setUsers] = useState<AdminUserRow[]>([]);
  const [txs, setTxs] = useState<AdminTransactionRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState<string | null>(null);
  const [grantUser, setGrantUser] = useState('');
  const [grantAmount, setGrantAmount] = useState('');
  const [busy, setBusy] = useState(false);

  const refresh = useCallback(async () => {
    setLoading(true);
    const [u, t] = await Promise.all([adminListUsers(), adminListTransactions()]);
    setUsers(u.data);
    setTxs(t.data);
    setLoading(false);
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  async function onGrant(e: FormEvent) {
    e.preventDefault();
    setMsg(null);
    const amt = Number(grantAmount);
    if (!grantUser.trim()) return setMsg('Enter recipient user ID.');
    if (!Number.isFinite(amt) || amt <= 0) return setMsg('Enter valid amount.');
    setBusy(true);
    const { error } = await adminGrantCredits(grantUser.trim(), Math.floor(amt));
    setBusy(false);
    if (error) return setMsg(error.message);
    setMsg('Credits granted');
    setGrantUser('');
    setGrantAmount('');
    await refresh();
  }

  return (
    <div className="mx-auto max-w-6xl space-y-6 p-4 md:p-8">
      <h1 className="text-2xl font-bold text-white">Admin Dashboard</h1>

      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <p className="text-sm text-white/60">Total users</p>
          <p className="mt-2 text-3xl font-bold text-white">{loading ? '—' : users.length}</p>
        </Card>
        <Card>
          <p className="text-sm text-white/60">Transactions</p>
          <p className="mt-2 text-3xl font-bold text-white">{loading ? '—' : txs.length}</p>
        </Card>
        <Card>
          <p className="text-sm text-white/60">Admin</p>
          <p className="mt-2 text-sm text-white/70">{profile?.email ?? '—'}</p>
        </Card>
      </div>

      <Card>
        <h2 className="mb-3 text-lg font-semibold text-white">Grant PN Credits</h2>
        <form onSubmit={onGrant} className="grid gap-3 md:grid-cols-3">
          <input
            placeholder="User ID (UUID)"
            value={grantUser}
            onChange={(e) => setGrantUser(e.target.value)}
            className="rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-white outline-none focus:border-cyan-400"
          />
          <input
            type="number"
            min="1"
            placeholder="Amount"
            value={grantAmount}
            onChange={(e) => setGrantAmount(e.target.value)}
            className="rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-white outline-none focus:border-cyan-400"
          />
          <button
            type="submit"
            disabled={busy}
            className="rounded-lg bg-gradient-to-r from-ice-500 to-cyan-500 px-4 py-2 text-sm font-semibold text-white disabled:opacity-50"
          >
            {busy ? 'Granting…' : 'Grant'}
          </button>
        </form>
        {msg && <p className="mt-2 text-sm text-cyan-400">{msg}</p>}
      </Card>

      <Card>
        <h2 className="mb-3 text-lg font-semibold text-white">Users</h2>
        {loading ? (
          <p className="text-sm text-white/60">Loading…</p>
        ) : (
          <ul className="divide-y divide-white/10">
            {users.map((u) => (
              <li key={u.user_id} className="flex items-center justify-between py-2 text-sm">
                <div>
                  <p className="text-white/90">{u.email}</p>
                  <p className="text-xs text-white/40">
                    {u.user_id} · role: {u.role}
                  </p>
                </div>
                <span className="text-cyan-300">{u.balance} PN</span>
              </li>
            ))}
          </ul>
        )}
      </Card>

      <Card>
        <h2 className="mb-3 text-lg font-semibold text-white">Recent transactions</h2>
        {loading ? (
          <p className="text-sm text-white/60">Loading…</p>
        ) : txs.length === 0 ? (
          <p className="text-sm text-white/60">No transactions yet.</p>
        ) : (
          <ul className="divide-y divide-white/10">
            {txs.slice(0, 20).map((t) => (
              <li key={t.id} className="flex items-center justify-between py-2 text-sm">
                <div>
                  <p className="text-white/90">{t.description ?? t.type}</p>
                  <p className="text-xs text-white/40">
                    {t.reference} · {new Date(t.created_at).toLocaleString()}
                  </p>
                </div>
                <span className="text-cyan-300">{t.amount} PN</span>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  );
}
