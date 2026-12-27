import { useCallback, useEffect, useState } from 'react';
import { useAuth } from '../auth/useAuth';
import {
  fetchWallet,
  fetchTransactions,
  Wallet,
  WalletTransaction,
} from './walletApi';

export function useWallet() {
  const { user } = useAuth();
  const [wallet, setWallet] = useState<Wallet | null>(null);
  const [transactions, setTransactions] = useState<WalletTransaction[]>([]);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    if (!user) {
      setWallet(null);
      setTransactions([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    const [w, t] = await Promise.all([
      fetchWallet(user.id),
      fetchTransactions(user.id),
    ]);
    setWallet(w.data);
    setTransactions(t.data);
    setLoading(false);
  }, [user]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  return { wallet, transactions, loading, refresh };
}
