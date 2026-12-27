import { useEffect, useState } from 'react';
import { useAuth } from '../../features/auth/useAuth';
import { useWallet } from '../../features/wallet/useWallet';
import { claimDemoCredits } from '../../features/wallet/walletApi';
import Card from '../../components/Card';

export default function Overview() {
  const { profile } = useAuth();
  const { wallet, transactions, loading, refresh } = useWallet();
  const [claiming, setClaiming] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  async function onClaim() {
    setMsg(null);
    setClaiming(true);
    const { error } = await claimDemoCredits(1000);
    setClaiming(false);
    if (error) {
      setMsg(error.message);
      return;
    }
    setMsg('Credited 1000 PN Credits (demo)');
    await refresh();
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-white">
        Welcome{profile?.full_name ? `, ${profile.full_name}` : ''}
      </h1>

      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <p className="text-sm text-white/60">PN Credits Balance</p>
          <p className="mt-2 text-3xl font-bold gradient-text">
            {loading ? '—' : wallet?.balance ?? 0}
          </p>
        </Card>
        <Card>
          <p className="text-sm text-white/60">Transactions</p>
          <p className="mt-2 text-3xl font-bold text-white">
            {loading ? '—' : transactions.length}
          </p>
        </Card>
        <Card>
          <p className="text-sm text-white/60">Demo Credit</p>
          <p className="mt-2 text-sm text-white/70">
            Claim 1000 PN Credits for testing.
          </p>
          <button
            onClick={onClaim}
            disabled={claiming}
            className="mt-3 rounded-lg bg-gradient-to-r from-ice-500 to-cyan-500 px-4 py-2 text-sm font-semibold text-white disabled:opacity-50"
          >
            {claiming ? 'Claiming…' : 'Claim 1000 PN Credits'}
          </button>
          {msg && <p className="mt-2 text-xs text-cyan-400">{msg}</p>}
        </Card>
      </div>

      <Card>
        <h2 className="mb-3 text-lg font-semibold text-white">Recent transactions</h2>
        {loading ? (
          <p className="text-sm text-white/60">Loading…</p>
        ) : transactions.length === 0 ? (
          <p className="text-sm text-white/60">No transactions yet.</p>
        ) : (
          <ul className="divide-y divide-white/10">
            {transactions.slice(0, 5).map((tx) => (
              <li key={tx.id} className="flex items-center justify-between py-3 text-sm">
                <span className="text-white/80">{tx.description ?? tx.type}</span>
                <span
                  className={
                    tx.type === 'debit' || tx.type === 'transfer_out'
                      ? 'text-red-400'
                      : 'text-cyan-400'
                  }
                >
                  {tx.type === 'debit' || tx.type === 'transfer_out' ? '−' : '+'}
                  {tx.amount} PN
                </span>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  );
}
