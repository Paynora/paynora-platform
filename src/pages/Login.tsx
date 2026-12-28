import { FormEvent, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useI18n } from '../lib/i18n';
import Card from '../components/Card';
import { signInWithEmail, sendPasswordReset } from '../features/auth/authApi';
import { useAuth } from '../features/auth/useAuth';

export default function Login() {
  const { t } = useI18n();
  const navigate = useNavigate();
  const { session } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);

  useEffect(() => {
    if (session) navigate('/dashboard', { replace: true });
  }, [session, navigate]);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setInfo(null);
    setLoading(true);
    const { error } = await signInWithEmail(email, password);
    setLoading(false);
    if (error) setError(error.message);
    else navigate('/dashboard', { replace: true });
  }

  async function onForgot() {
    if (!email) return setError(t.login.enterEmailFirst ?? 'Enter your email first.');
    setError(null);
    const { error } = await sendPasswordReset(email);
    if (error) setError(error.message);
    else setInfo(t.login.resetSent ?? 'Password reset email sent.');
  }

  return (
    <div className="mx-auto flex max-w-md flex-col px-4 py-16 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-bold gradient-text">{t.login.title}</h1>
      <p className="mt-2 text-sm text-white/60">{t.login.subtitle}</p>
      <Card className="mt-8">
        <form className="space-y-4" onSubmit={onSubmit}>
          <div>
            <label className="mb-1 block text-sm text-white/70">{t.login.email}</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-white outline-none focus:border-cyan-400"
            />
          </div>
          <div>
            <label className="mb-1 block text-sm text-white/70">{t.login.password}</label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-white outline-none focus:border-cyan-400"
            />
          </div>
          {error && <p className="text-sm text-red-400">{error}</p>}
          {info && <p className="text-sm text-cyan-400">{info}</p>}
          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-lg bg-gradient-to-r from-ice-500 to-cyan-500 py-2 font-semibold text-white disabled:opacity-50"
          >
            {loading ? t.common.loading : t.login.submit}
          </button>
          <button
            type="button"
            onClick={onForgot}
            className="w-full text-center text-sm text-white/60 hover:text-cyan-400"
          >
            {t.login.forgot ?? 'Forgot password?'}
          </button>
        </form>
        <p className="mt-4 text-center text-sm text-white/60">
          {t.login.noAccount}{' '}
          <Link to="/register" className="text-cyan-400 hover:underline">
            {t.login.registerLink}
          </Link>
        </p>
      </Card>
    </div>
  );
}
