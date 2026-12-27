import { FormEvent, useState } from 'react';
import { useI18n } from '../lib/i18n';
import Card from '../components/Card';

export default function Contact() {
  const { t } = useI18n();
  const [sent, setSent] = useState(false);

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    setSent(true);
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-16 sm:px-6 lg:px-8">
      <h1 className="text-4xl font-bold gradient-text">{t.contact.title}</h1>
      <p className="mt-4 text-white/60">{t.contact.subtitle}</p>
      <Card className="mt-8">
        <form onSubmit={onSubmit} className="space-y-4">
          <div>
            <label className="mb-1 block text-sm text-white/70">{t.contact.name}</label>
            <input
              required
              className="w-full rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-white outline-none focus:border-cyan-400"
            />
          </div>
          <div>
            <label className="mb-1 block text-sm text-white/70">{t.contact.email}</label>
            <input
              type="email"
              required
              className="w-full rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-white outline-none focus:border-cyan-400"
            />
          </div>
          <div>
            <label className="mb-1 block text-sm text-white/70">{t.contact.message}</label>
            <textarea
              required
              rows={4}
              className="w-full rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-white outline-none focus:border-cyan-400"
            />
          </div>
          <button
            type="submit"
            className="rounded-lg bg-gradient-to-r from-ice-500 to-cyan-500 px-5 py-2 font-semibold text-white"
          >
            {t.contact.send}
          </button>
          {sent && <p className="text-sm text-cyan-400">{t.contact.sent}</p>}
        </form>
      </Card>
    </div>
  );
}
