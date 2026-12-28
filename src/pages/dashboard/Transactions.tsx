import { useState } from 'react';
import Card from '../../components/Card';
import { useWallet } from '../../features/wallet/useWallet';
import { WalletTransaction } from '../../features/wallet/walletApi';

export default function Transactions() {
  const { transactions, loading } = useWallet();
  const [selected, setSelected] = useState<WalletTransaction | null>(null);

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-white">Transactions</h1>

      <Card>
        {loading ? (
          <p className="text-sm text-white/60">Loading…</p>
        ) : transactions.length === 0 ? (
          <p className="text-sm text-white/60">No transactions yet.</p>
        ) : (
          <ul className="divide-y divide-white/10">
            {transactions.map((tx) => (
              <li
                key={tx.id}
                className="flex cursor-pointer items-center justify-between py-3 text-sm hover:bg-white/5"
                onClick={() => setSelected(tx)}
              >
                <div>
                  <p className="text-white/80">{tx.description ?? tx.type}</p>
                  <p className="text-xs text-white/40">
                    {new Date(tx.created_at).toLocaleString()}
                  </p>
                </div>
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

      {selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
          <Card className="w-full max-w-lg">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-semibold text-white">Transaction details</h2>
              <button
                onClick={() => setSelected(null)}
                className="text-white/60 hover:text-white"
              >
                ✕
              </button>
            </div>
            <dl className="space-y-2 text-sm">
              <div className="flex justify-between">
                <dt className="text-white/60">ID</dt>
                <dd className="text-white/90 break-all">{selected.id}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-white/60">Type</dt>
                <dd className="text-white/90">{selected.type}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-white/60">Amount</dt>
                <dd className="text-white/90">{selected.amount} PN</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-white/60">Balance after</dt>
                <dd className="text-white/90">{selected.balance_after} PN</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-white/60">Reference</dt>
                <dd className="text-white/90 break-all">{selected.reference}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-white/60">Status</dt>
                <dd className="text-white/90">{selected.status}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-white/60">Description</dt>
                <dd className="text-white/90">{selected.description ?? '—'}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-white/60">Date</dt>
                <dd className="text-white/90">
                  {new Date(selected.created_at).toLocaleString()}
                </dd>
              </div>
            </dl>
          </Card>
        </div>
      )}
    </div>
  );
}
