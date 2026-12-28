import { useState } from 'react';
import Card from '../../components/Card';
import { useWallet } from '../../features/wallet/useWallet';
import {
  claimDemoCredits,
  transferCredits,
} from '../../features/wallet/walletApi';

export default function Wallet() {
  const { wallet, loading, refresh } = useWallet();
  const [toUser, setToUser] = useState('');
  const [amount, setAmount] = useState('');
  const [desc, setDesc] = useState('Demo transfer');
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  async function onClaim() {
    setMsg(null);
    setBusy(true);
    const { error } = await claimDemoCredits(1000);
    if (error) {
      setBusy(false);
      return setMsg(error.message);
    }
    // wait briefly for DB commit, then refresh
    await new Promise((r) => setTimeout(r, 400));
    await refresh();
    setBusy(false);
    setMsg('Credited 1000 PN Credits');
  }

  async function onTransfer() {
    setMsg(null);
    const amt = Number(amount);
    if (!toUser.trim()) return setMsg('Enter recipient user ID.');
    if (!Number.isFinite(amt) || amt <= 0) return setMsg('Enter valid amount.');
    setBusy(true);
    const { error } = await transferCredits(
      toUser.trim(),
      Math.floor(amt),
      desc
    );
    if (error) {
      setBusy(false);
      return setMsg(error.message);
    }
    await new Promise((r) => setTimeout(r, 400));
    await refresh();
    setBusy(false);
    setMsg('Transfer completed');
    setAmount('');
    setToUser('');
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-white">Wallet</h1>

      <Card>
        <p className="text-sm text-white/60">Balance</p>
        <p className="mt-2 text-4xl font-bold gradient-text">
          {loading ? '—' : wallet?.balance ?? 0}{' '}
          <span className="text-lg">PN</span>
        </p>
      </Card>

      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <h2 className="mb-2 text-lg font-semibold text-white">Demo credit</h2>
          <p className="mb-3 text-sm text-white/60">
            Add 1000 PN Credits for sandbox testing.
          </p>
          <button
            onClick={onClaim}
            disabled={busy}
            className="rounded-lg bg-gradient-to-r from-ice-500 to-cyan-500 px-4 py-2 text-sm font-semibold text-white disabled:opacity-50"
          >
            {busy ? 'Working…' : 'Claim 1000 PN Credits'}
          </button>
        </Card>

        <Card>
          <h2 className="mb-2 text-lg font-semibold text-white">Demo transfer</h2>
          <p className="mb-3 text-sm text-white/60">
            Send PN Credits to another user (sandbox).
          </p>
          <div className="space-y-2">
            <input
              placeholder="Recipient user ID (UUID)"
              value={toUser}
              onChange={(e) => setToUser(e.target.value)}
              className="w-full rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-white outline-none focus:border-cyan-400"
            />
            <input
              placeholder="Amount"
              type="number"
              min="1"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="w-full rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-white outline-none focus:border-cyan-400"
            />
            <input
              placeholder="Description"
              value={desc}
              onChange={(e) => setDesc(e.target.value)}
              className="w-full rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-white outline-none focus:border-cyan-400"
            />
            <button
              onClick={onTransfer}
              disabled={busy}
              className="rounded-lg bg-gradient-to-r from-ice-500 to-cyan-500 px-4 py-2 text-sm font-semibold text-white disabled:opacity-50"
            >
              {busy ? 'Working…' : 'Send'}
            </button>
          </div>
        </Card>
      </div>

      {msg && <p className="text-sm text-cyan-400">{msg}</p>}
    </div>
  );
}
