import { Link } from 'react-router-dom';
import { useI18n } from '../lib/i18n';
import Card from '../components/Card';

export default function Register() {
  const { t } = useI18n();
  return (
    <div className="mx-auto flex max-w-md flex-col px-4 py-16 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-bold gradient-text">{t.register.title}</h1>
      <p className="mt-2 text-sm text-white/60">{t.register.subtitle}</p>
      <Card className="mt-8">
        <form className="space-y-4" onSubmit={(e) => e.preventDefault()}>
          <div>
            <label className="mb-1 block text-sm text-white/70">{t.register.name}</label>
            <input
              className="w-full rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-white outline-none focus:border-cyan-400"
            />
          </div>
          <div>
            <label className="mb-1 block text-sm text-white/70">{t.register.email}</label>
            <input
              type="email"
              className="w-full rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-white outline-none focus:border-cyan-400"
            />
          </div>
          <div>
            <label className="mb-1 block text-sm text-white/70">{t.register.password}</label>
            <input
              type="password"
              className="w-full rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-white outline-none focus:border-cyan-400"
            />
          </div>
          <button
            type="submit"
            className="w-full rounded-lg bg-gradient-to-r from-ice-500 to-cyan-500 py-2 font-semibold text-white"
          >
            {t.register.submit}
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
