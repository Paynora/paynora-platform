import { Link } from 'react-router-dom';
import { useI18n } from '../lib/i18n';
import Card from '../components/Card';

export default function Developers() {
  const { t } = useI18n();
  return (
    <div className="mx-auto max-w-4xl px-4 py-16 sm:px-6 lg:px-8">
      <h1 className="text-4xl font-bold gradient-text">{t.developers.title}</h1>
      <p className="mt-4 text-white/60">{t.developers.subtitle}</p>
      <Card className="mt-10">
        <h2 className="text-xl font-semibold text-white">{t.developers.apiTitle}</h2>
        <p className="mt-2 text-white/60">{t.developers.apiDesc}</p>
        <Link
          to="/api-docs"
          className="mt-4 inline-block rounded-lg bg-gradient-to-r from-ice-500 to-cyan-500 px-5 py-2 font-semibold text-white"
        >
          {t.nav.docs}
        </Link>
      </Card>
    </div>
  );
}
