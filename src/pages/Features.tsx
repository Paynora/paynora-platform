import { useI18n } from '../lib/i18n';
import Card from '../components/Card';

export default function Features() {
  const { t } = useI18n();
  return (
    <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
      <h1 className="text-4xl font-bold gradient-text">{t.features.title}</h1>
      <p className="mt-4 max-w-2xl text-white/60">{t.features.subtitle}</p>
      <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {t.features.items.map((f, i) => (
          <Card key={i}>
            <h3 className="mb-2 text-lg font-semibold text-white">{f.title}</h3>
            <p className="text-sm text-white/60">{f.desc}</p>
          </Card>
        ))}
      </div>
    </div>
  );
}
