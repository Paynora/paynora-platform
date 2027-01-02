import { useParams } from 'react-router-dom';
import Card from '../../components/Card';

export default function DeveloperDocs() {
  const { merchantId } = useParams();
  const apiBase = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/api-v1`;

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-white">Developer API</h1>

      <Card>
        <p className="text-sm text-white/60">Base URL</p>
        <code className="mt-2 block break-all rounded-lg bg-black/40 p-3 text-xs text-cyan-200">
          {apiBase}
        </code>
        <p className="mt-2 text-xs text-white/40">
          API base for merchant <code>{merchantId}</code>
        </p>
      </Card>

      <Card>
        <h2 className="mb-2 text-lg font-semibold text-white">Authentication</h2>
        <p className="mb-3 text-sm text-white/60">
          Include your API key in the Authorization header:
        </p>
        <pre className="overflow-x-auto rounded-lg bg-black/40 p-3 text-xs text-cyan-200">
{`Authorization: Bearer pn_live_...`}
        </pre>
      </Card>

      <Card>
        <h2 className="mb-2 text-lg font-semibold text-white">Endpoints</h2>
        <ul className="space-y-3 text-sm">
          <li>
            <span className="rounded bg-cyan-500/20 px-2 py-0.5 text-xs text-cyan-300">GET</span>{' '}
            <code className="text-white">/me</code> — current merchant
          </li>
          <li>
            <span className="rounded bg-cyan-500/20 px-2 py-0.5 text-xs text-cyan-300">POST</span>{' '}
            <code className="text-white">/payment-requests</code> — create request
          </li>
          <li>
            <span className="rounded bg-cyan-500/20 px-2 py-0.5 text-xs text-cyan-300">GET</span>{' '}
            <code className="text-white">/payment-requests</code> — list
          </li>
          <li>
            <span className="rounded bg-cyan-500/20 px-2 py-0.5 text-xs text-cyan-300">GET</span>{' '}
            <code className="text-white">/payment-requests/:id</code> — detail
          </li>
        </ul>
      </Card>

      <Card>
        <h2 className="mb-2 text-lg font-semibold text-white">
          Example: create payment request
        </h2>
        <pre className="overflow-x-auto rounded-lg bg-black/40 p-3 text-xs text-cyan-200">
{`curl -X POST "${apiBase}/payment-requests" \\
  -H "Authorization: Bearer pn_live_..." \\
  -H "Content-Type: application/json" \\
  -H "Idempotency-Key: my-unique-key" \\
  -d '{"amount": 1000, "description": "Order #123"}'`}
        </pre>
      </Card>
    </div>
  );
}
