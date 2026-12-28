import { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../auth/useAuth';

export function useIsAdmin() {
  const { session } = useAuth();
  const [isAdmin, setIsAdmin] = useState<boolean | null>(null);

  useEffect(() => {
    if (!session) {
      setIsAdmin(false);
      return;
    }
    supabase.rpc('is_admin').then(({ data, error }) => {
      if (error) {
        // eslint-disable-next-line no-console
        console.error('is_admin error:', error);
        setIsAdmin(false);
        return;
      }
      setIsAdmin(Boolean(data));
    });
  }, [session]);

  return isAdmin;
}
