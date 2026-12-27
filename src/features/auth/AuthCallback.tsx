import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { supabase } from '../../lib/supabase';
import Loading from '../../components/Loading';

export default function AuthCallback() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function run() {
      const type = params.get('type');

      // Give Supabase client a moment to process the URL (PKCE / hash / code)
      const { data, error } = await supabase.auth.getSession();

      if (error) {
        setError(error.message);
        return;
      }

      if (data.session) {
        navigate(type === 'recovery' ? '/reset-password' : '/', { replace: true });
        return;
      }

      // Retry once after short delay (OAuth/email confirmation may still be settling)
      setTimeout(async () => {
        const { data: s } = await supabase.auth.getSession();
        if (s.session) {
          navigate(type === 'recovery' ? '/reset-password' : '/', { replace: true });
        } else {
          // Even without session, redirect to login (email may just be confirmed)
          navigate('/login', { replace: true });
        }
      }, 800);
    }

    run();
  }, [navigate, params]);

  if (error) {
    return (
      <div className="mx-auto max-w-md px-4 py-24 text-center">
        <h1 className="text-2xl font-bold text-white">Authentication error</h1>
        <p className="mt-2 text-white/60">{error}</p>
        <a href="/login" className="mt-6 inline-block rounded-lg bg-ice-500 px-4 py-2 text-white">
          Back to login
        </a>
      </div>
    );
  }

  return <Loading />;
}
