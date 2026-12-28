import { Link, useNavigate } from 'react-router-dom';
import { useEffect } from 'react';
import { useI18n } from '../lib/i18n';
import Card from '../components/Card';
import { useAuth } from '../features/auth/useAuth';

export default function Home() {
  const { t } = useI18n();
  const { session, loading } = useAuth();
  const navigate = useNavigate();

  // Redirect logged-in users to dashboard
  useEffect(() => {
    if (!loading && session) {
      navigate('/dashboard', { replace: true });
    }
  }, [loading, session, navigate]);

  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-ice-500/10 via-transparent to-transparent" />
        <div className="mx-auto max-w-7xl px-4 py-24 sm:px-6 lg:px-8 lg:py-32">
          <div className="mx-auto max-w-3xl text-center">
            <h1 className="text-4xl font-bold tracking-tight sm:text-6xl">
              <span className="gradient-text">{t.home.heroTitle}</span>
            </h1>
            <p className="mt-6 text-lg text-white/70">{t.home.heroSubtitle}</p>
            <div className="mt-10 flex flex-wrap justify-center gap-4">
              <Link
                to="/register"
                className="rounded-lg bg-gradient-to-r from-ice-500 to-cyan-500 px-6 py-3 font-semibold text-white shadow-glow hover:opacity-90"
              >
                {t.home.getStarted}
              </Link>
              <Link
                to="/api-docs"
                className="rounded-lg border border-white/20 bg-white/5 px-6 py-3 font-semibold text-white hover:bg-white/10"
              >
                {t.home.viewDocs}
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="text-center">
          <h2 className="text-3xl font-bold sm:text-4xl">{t.home.featuresTitle}</h2>
          <p className="mt-4 text-white/60">{t.home.featuresSubtitle}</p>
        </div>
        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {t.features.items.slice(0, 6).map((f, i) => (
            <Card key={i}>
              <h3 className="mb-2 text-lg font-semibold text-white">{f.title}</h3>
              <p className="text-sm text-white/60">{f.desc}</p>
            </Card>
          ))}
        </div>
      </section>

      {/* Security */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="glass rounded-3xl p-10 md:p-16">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-3xl font-bold sm:text-4xl">{t.home.securityTitle}</h2>
            <p className="mt-4 text-white/60">{t.home.securitySubtitle}</p>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="mx-auto max-w-7xl px-4 pb-24 sm:px-6 lg:px-8">
        <div className="rounded-3xl bg-gradient-to-r from-ice-600/30 to-cyan-500/30 p-10 text-center md:p-16">
          <h2 className="text-3xl font-bold sm:text-4xl">{t.home.ctaTitle}</h2>
          <p className="mt-4 text-white/70">{t.home.ctaSubtitle}</p>
          <Link
            to="/register"
            className="mt-8 inline-block rounded-lg bg-white px-6 py-3 font-semibold text-navy hover:opacity-90"
          >
            {t.home.ctaButton}
          </Link>
        </div>
      </section>
    </div>
  );
}
