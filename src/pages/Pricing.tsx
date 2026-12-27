import { Link } from 'react-router-dom';
import { useI18n } from '../lib/i18n';
import Card from '../components/Card';

export default function Pricing() {
  const { t } = useI18n();
  return (
    <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
      <h1 className="text-4xl font-bold gradient-text">{t.pricing.title}</h1>
      <p className="mt-4 text-white/60">{t.pricing.subtitle}</p>
      <div className="mt-12 grid gap-6 md:grid-cols-2">
        <Card>
          <h2 className="text-2xl font-bold text-white">{t.pricing.free}</h2>
          <p className="mt-2 text-4xl font-bold gradient-text">{t.pricing.freePrice}</p>
          <p className="mt-4 text-white/60">{t.pricing.freeDesc}</p>
          <Link
            to="/register"
            className="mt-6 inline-block rounded-lg bg-gradient-to-r from-ice-500 to-cyan-500 px-5 py-2 font-semibold text-white"
          >
            {t.pricing.cta}
          </Link>
        </Card>
        <Card>
          <h2 className="text-2xl font-bold text-white">{t.pricing.pro}</h2>
          <p className="mt-2 text-2xl font-bold text-cyan-400">{t.pricing.proPrice}</p>
          <p className="mt-4 text-white/60">{t.pricing.proDesc}</p>
          <Link
            to="/contact"
            className="mt-6 inline-block rounded-lg border border-white/20 px-5 py-2 font-semibold text-white hover:bg-white/5"
          >
            {t.nav.contact}
          </Link>
        </Card>
      </div>
    </div>
  );
}
