import { useI18n } from '../lib/i18n';
import Card from '../components/Card';

const endpoints = [
  { method: 'GET', path: '/api/v1/me', desc: 'Return current merchant info' },
  { method: 'POST', path: '/api/v1/payment-requests', desc: 'Create a payment request' },
  { method: 'GET', path: '/api/v1/payment-requests', desc: 'List payment requests' },
  { method: 'GET', path: '/api/v1/payment-requests/:id', desc: 'Get payment request' },
];

export default function ApiDocs() {
  const { t } = useI18n();
  return (
    <div className="mx-auto max-w-4xl px-4 py-16 sm:px-6 lg:px-8">
      <h1 className="text-4xl font-bold gradient-text">{t.apiDocs.title}</h1>
      <p className="mt-4 text-white/60">{t.apiDocs.subtitle}</p>

      <Card className="mt-10">
        <h2 className="text-xl font-semibold text-white">{t.apiDocs.authTitle}</h2>
        <p className="mt-2 text-white/60">{t.apiDocs.authDesc}</p>
        <pre className="mt-4 overflow-x-auto rounded-lg bg-black/40 p-4 text-sm text-cyan-300">
{`Authorization: Bearer YOUR_API_KEY`}
        </pre>
      </Card>

      <h2 className="mt-10 text-2xl font-bold text-white">{t.apiDocs.endpointsTitle}</h2>
      <div className="mt-4 space-y-3">
        {endpoints.map((e, i) => (
          <Card key={i} className="flex items-center gap-4 p-4">
            <span className="rounded bg-cyan-500/20 px-2 py-1 text-xs font-bold text-cyan-300">
              {e.method}
            </span>
            <code className="flex-1 text-sm text-white">{e.path}</code>
            <span className="text-xs text-white/60">{e.desc}</span>
          </Card>
        ))}
      </div>
    </div>
  );
}
