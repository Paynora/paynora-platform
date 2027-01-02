import { FormEvent, useCallback, useEffect, useState } from 'react';
import Card from '../../components/Card';
import {
  adminGrantCredits,
  adminListTransactions,
  adminListUsers,
  AdminTransactionRow,
  AdminUserRow,
} from '../../features/admin/adminApi';
import {
  listWebhookEndpoints,
  WebhookEndpoint,
} from '../../features/webhooks/webhookApi';
import { supabase } from '../../lib/supabase';

interface MerchantRow {
  id: string;
  name: string;
  slug: string;
  status: string;
  owner_id: string;
}

interface PRRow {
  id: string;
  merchant_id: string;
  amount: number;
  status: string;
  reference: string;
  created_at: string;
}

interface AuditRow {
  id: string;
  actor_email: string | null;
  action: string;
  target_type: string | null;
  target_id: string | null;
  created_at: string;
}

type Tab = 'overview' | 'users' | 'merchants' | 'pr' | 'webhooks' | 'audit';

export default function AdminDashboard() {
  const [tab, setTab] = useState<Tab>('overview');
  const [users, setUsers] = useState<AdminUserRow[]>([]);
  const [txs, setTxs] = useState<AdminTransactionRow[]>([]);
  const [merchants, setMerchants] = useState<MerchantRow[]>([]);
  const [prs, setPrs] = useState<PRRow[]>([]);
  const [webhooks, setWebhooks] = useState<WebhookEndpoint[]>([]);
  const [audits, setAudits] = useState<AuditRow[]>([]);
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

    const { data: m } = await supabase.rpc('rpc_admin_list_merchants');
    setMerchants((m ?? []) as MerchantRow[]);

    const { data: p } = await supabase.rpc('rpc_admin_list_payment_requests');
    setPrs((p ?? []) as PRRow[]);

    const { data: w } = await supabase.rpc('rpc_admin_list_webhooks');
    setWebhooks((w ?? []) as WebhookEndpoint[]);

    const { data: a } = await supabase.rpc('rpc_admin_list_audit');
    setAudits((a ?? []) as AuditRow[]);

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

  const tabClass = (t: Tab) =>
    `rounded-lg px-3 py-1.5 text-sm ${
      tab === t
        ? 'bg-cyan-400/20 text-cyan-300'
        : 'text-white/70 hover:bg-white/5'
    }`;

  return (
    <div className="mx-auto max-w-6xl space-y-6 p-4 md:p-8">
      <h1 className="text-2xl font-bold text-white">Admin Dashboard</h1>

      <div className="flex flex-wrap gap-2">
        <button className={tabClass('overview')} onClick={() => setTab('overview')}>Overview</button>
        <button className={tabClass('users')} onClick={() => setTab('users')}>Users</button>
        <button className={tabClass('merchants')} onClick={() => setTab('merchants')}>Merchants</button>
        <button className={tabClass('pr')} onClick={() => setTab('pr')}>Payment Requests</button>
        <button className={tabClass('webhooks')} onClick={() => setTab('webhooks')}>Webhooks</button>
        <button className={tabClass('audit')} onClick={() => setTab('audit')}>Audit Logs</button>
      </div>

      {tab === 'overview' && (
        <div className="space-y-6">
          <div className="grid gap-4 md:grid-cols-4">
            <Card><p className="text-sm text-white/60">Users</p><p className="mt-2 text-3xl font-bold text-white">{loading ? '—' : users.length}</p></Card>
            <Card><p className="text-sm text-white/60">Merchants</p><p className="mt-2 text-3xl font-bold text-white">{loading ? '—' : merchants.length}</p></Card>
            <Card><p className="text-sm text-white/60">Payment Requests</p><p className="mt-2 text-3xl font-bold text-white">{loading ? '—' : prs.length}</p></Card>
            <Card><p className="text-sm text-white/60">Transactions</p><p className="mt-2 text-3xl font-bold text-white">{loading ? '—' : txs.length}</p></Card>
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
        </div>
      )}

      {tab === 'users' && (
        <Card>
          <h2 className="mb-3 text-lg font-semibold text-white">All users</h2>
          {loading ? (
            <p className="text-sm text-white/60">Loading…</p>
          ) : (
            <ul className="divide-y divide-white/10">
              {users.map((u) => (
                <li key={u.user_id} className="flex items-center justify-between py-2 text-sm">
                  <div>
                    <p className="text-white/90">{u.email}</p>
                    <p className="text-xs text-white/40">{u.user_id} · role: {u.role}</p>
                  </div>
                  <span className="text-cyan-300">{u.balance} PN</span>
                </li>
              ))}
            </ul>
          )}
        </Card>
      )}

      {tab === 'merchants' && (
        <Card>
          <h2 className="mb-3 text-lg font-semibold text-white">Merchants</h2>
          <ul className="divide-y divide-white/10">
            {merchants.map((m) => (
              <li key={m.id} className="flex items-center justify-between py-2 text-sm">
                <div>
                  <p className="text-white/90">{m.name}</p>
                  <p className="text-xs text-white/40">{m.id} · /{m.slug} · {m.status}</p>
                </div>
              </li>
            ))}
          </ul>
        </Card>
      )}

      {tab === 'pr' && (
        <Card>
          <h2 className="mb-3 text-lg font-semibold text-white">Payment Requests</h2>
          <ul className="divide-y divide-white/10">
            {prs.map((p) => (
              <li key={p.id} className="flex items-center justify-between py-2 text-sm">
                <div>
                  <p className="text-white/90">{p.amount} PN · {p.status}</p>
                  <p className="text-xs text-white/40">{p.reference} · {new Date(p.created_at).toLocaleString()}</p>
                </div>
              </li>
            ))}
          </ul>
        </Card>
      )}

      {tab === 'webhooks' && (
        <Card>
          <h2 className="mb-3 text-lg font-semibold text-white">Webhook Endpoints</h2>
          <ul className="divide-y divide-white/10">
            {webhooks.map((w) => (
              <li key={w.id} className="py-2 text-sm">
                <p className="text-white/90 break-all">{w.url}</p>
                <p className="text-xs text-white/40">{w.events.join(', ')}</p>
              </li>
            ))}
          </ul>
        </Card>
      )}

      {tab === 'audit' && (
        <Card>
          <h2 className="mb-3 text-lg font-semibold text-white">Audit Logs</h2>
          <ul className="divide-y divide-white/10">
            {audits.map((a) => (
              <li key={a.id} className="py-2 text-sm">
                <p className="text-white/90">{a.action}</p>
                <p className="text-xs text-white/40">
                  {a.actor_email} · {a.target_type}:{a.target_id} · {new Date(a.created_at).toLocaleString()}
                </p>
              </li>
            ))}
          </ul>
        </Card>
      )}
    </div>
  );
}
