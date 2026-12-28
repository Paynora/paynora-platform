import { ReactNode, useEffect, useState } from 'react';
import { Navigate } from 'react-router-dom';
import { supabase } from '../../lib/supabase';
import Loading from '../../components/Loading';

export default function AdminRoute({ children }: { children: ReactNode }) {
  const [state, setState] = useState<'loading' | 'admin' | 'denied'>('loading');

  useEffect(() => {
    supabase.rpc('is_admin').then(({ data, error }) => {
      if (error) return setState('denied');
      setState(data ? 'admin' : 'denied');
    });
  }, []);

  if (state === 'loading') return <Loading />;
  if (state === 'denied') return <Navigate to="/dashboard" replace />;
  return <>{children}</>;
}
