import { useCallback, useEffect, useState } from 'react';
import { useAuth } from '../auth/useAuth';
import {
  ensureWallet,
  fetchTransactions,
  Wallet,
  WalletTransaction,
} from './walletApi';

export function useWallet() {
  const { session } = useAuth();
  const userId = session?.user?.id ?? null;

  const [wallet, setWallet] = useState<Wallet | null>(null);
  const [transactions, setTransactions] = useState<WalletTransaction[]>([]);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    if (!userId) {
      setWallet(null);
      setTransactions([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    const [w, t] = await Promise.all([
      ensureWallet(userId),
      fetchTransactions(userId),
    ]);
    setWallet(w.data);
    setTransactions(t.data);
    setLoading(false);
  }, [userId]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  return { wallet, transactions, loading, refresh };
}
