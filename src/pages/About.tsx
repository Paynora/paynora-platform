import { useI18n } from '../lib/i18n';

export default function About() {
  const { t } = useI18n();
  return (
    <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6 lg:px-8">
      <h1 className="text-4xl font-bold gradient-text">{t.about.title}</h1>
      <p className="mt-6 text-white/70 leading-relaxed">{t.about.body}</p>
    </div>
  );
}
