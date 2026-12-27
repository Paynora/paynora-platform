import { FormEvent, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useI18n } from '../lib/i18n';
import Card from '../components/Card';
import { updatePassword } from '../features/auth/authApi';

export default function ResetPassword() {
  const { t } = useI18n();
  const navigate = useNavigate();
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    if (password.length < 6) return setError('Password must be at least 6 characters.');
    setLoading(true);
    const { error } = await updatePassword(password);
    setLoading(false);
    if (error) setError(error.message);
    else {
      setDone(true);
      setTimeout(() => navigate('/login'), 2000);
    }
  }

  return (
    <div className="mx-auto flex max-w-md flex-col px-4 py-16 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-bold gradient-text">Reset password</h1>
      <Card className="mt-8">
        <form className="space-y-4" onSubmit={onSubmit}>
          <div>
            <label className="mb-1 block text-sm text-white/70">New password</label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-white outline-none focus:border-cyan-400"
            />
          </div>
          {error && <p className="text-sm text-red-400">{error}</p>}
          {done && <p className="text-sm text-cyan-400">Password updated. Redirecting...</p>}
          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-lg bg-gradient-to-r from-ice-500 to-cyan-500 py-2 font-semibold text-white disabled:opacity-50"
          >
            {loading ? t.common.loading : 'Update password'}
          </button>
        </form>
      </Card>
    </div>
  );
}
