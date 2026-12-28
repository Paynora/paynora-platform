import { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';

export function useIsAdmin() {
  const [isAdmin, setIsAdmin] = useState<boolean | null>(null);
  useEffect(() => {
    supabase.rpc('is_admin').then(({ data }) => {
      setIsAdmin(Boolean(data));
    });
  }, []);
  return isAdmin;
}
