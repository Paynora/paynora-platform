import { FormEvent, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useI18n } from '../lib/i18n';
import Card from '../components/Card';
import { signUpWithEmail } from '../features/auth/authApi';
import { useAuth } from '../features/auth/useAuth';

export default function Register() {
  const { t } = useI18n();
  const navigate = useNavigate();
  const { session } = useAuth();
  const [fullName, setFullName] = useState('');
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
    if (password.length < 6)
      return setError(t.register.passwordTooShort ?? 'Password must be at least 6 characters.');
    setLoading(true);
    const { error } = await signUpWithEmail(email, password, fullName);
    setLoading(false);
    if (error) return setError(error.message);
    setInfo(t.register.checkEmail ?? 'Check your email to confirm your account, then log in.');
    setTimeout(() => navigate('/dashboard'), 2500);
  }

  return (
    <div className="mx-auto flex max-w-md flex-col px-4 py-16 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-bold gradient-text">{t.register.title}</h1>
      <p className="mt-2 text-sm text-white/60">{t.register.subtitle}</p>
      <Card className="mt-8">
        <form className="space-y-4" onSubmit={onSubmit}>
          <div>
            <label className="mb-1 block text-sm text-white/70">{t.register.name}</label>
            <input
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="w-full rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-white outline-none focus:border-cyan-400"
            />
          </div>
          <div>
            <label className="mb-1 block text-sm text-white/70">{t.register.email}</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-white outline-none focus:border-cyan-400"
            />
          </div>
          <div>
            <label className="mb-1 block text-sm text-white/70">{t.register.password}</label>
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
            {loading ? t.common.loading : t.register.submit}
          </button>
        </form>
        <p className="mt-4 text-center text-sm text-white/60">
          {t.register.haveAccount}{' '}
          <Link to="/login" className="text-cyan-400 hover:underline">
            {t.register.loginLink}
          </Link>
        </p>
      </Card>
    </div>
  );
}
