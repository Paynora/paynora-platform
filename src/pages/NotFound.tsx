import { Link } from 'react-router-dom';
import { useI18n } from '../lib/i18n';

export default function NotFound() {
  const { t } = useI18n();
  return (
    <div className="mx-auto flex max-w-md flex-col items-center px-4 py-24 text-center">
      <h1 className="text-6xl font-bold gradient-text">404</h1>
      <h2 className="mt-4 text-2xl font-bold text-white">{t.notFound.title}</h2>
      <p className="mt-2 text-white/60">{t.notFound.desc}</p>
      <Link
        to="/"
        className="mt-6 rounded-lg bg-gradient-to-r from-ice-500 to-cyan-500 px-5 py-2 font-semibold text-white"
      >
        {t.notFound.home}
      </Link>
    </div>
  );
}
