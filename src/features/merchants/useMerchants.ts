import { useCallback, useEffect, useState } from 'react';
import { useAuth } from '../auth/useAuth';
import { listMerchants, Merchant } from './merchantApi';

export function useMerchants() {
  const { user } = useAuth();
  const [merchants, setMerchants] = useState<Merchant[]>([]);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    if (!user) {
      setMerchants([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    const { data } = await listMerchants();
    setMerchants(data);
    setLoading(false);
  }, [user]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  return { merchants, loading, refresh };
}
