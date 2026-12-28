import { useCallback, useEffect, useState } from 'react';
import { useAuth } from '../auth/useAuth';
import { supabase } from '../../lib/supabase';
import {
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
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    if (!userId) {
      setWallet(null);
      setTransactions([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);

    const { data, error } = await supabase
      .from('wallets')
      .select('*')
      .eq('user_id', userId)
      .maybeSingle();

    if (error) setError(error.message);
    setWallet((data as Wallet) ?? null);

    const t = await fetchTransactions(userId);
    setTransactions(t.data);
    setLoading(false);
  }, [userId]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  return { wallet, transactions, loading, error, refresh };
}
