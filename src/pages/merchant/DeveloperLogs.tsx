import { useCallback, useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import Card from '../../components/Card';
import { listApiRequests, ApiRequestRow } from '../../features/developers/devApi';

export default function DeveloperLogs() {
  const { merchantId } = useParams();
  const [items, setItems] = useState<ApiRequestRow[]>([]);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    if (!merchantId) return;
    setLoading(true);
    const { data } = await listApiRequests(merchantId);
    setItems(data);
    setLoading(false);
  }, [merchantId]);

  useEffect(() => { refresh(); }, [refresh]);

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-white">API Request Logs</h1>
      <Card>
        {loading ? (
          <p className="text-sm text-white/60">Loading…</p>
        ) : items.length === 0 ? (
          <p className="text-sm text-white/60">No requests yet.</p>
        ) : (
          <ul className="divide-y divide-white/10">
            {items.map((r) => (
              <li key={r.id} className="py-2 text-sm">
                <div className="flex items-center justify-between">
                  <div>
                    <span className="text-cyan-300">{r.method}</span>{' '}
                    <span className="text-white/90">{r.path}</span>
                  </div>
                  <span className={r.status_code >= 400 ? 'text-red-400' : 'text-cyan-400'}>
                    {r.status_code}
                  </span>
                </div>
                <p className="text-xs text-white/40">
                  {new Date(r.created_at).toLocaleString()} · {r.duration_ms}ms
                </p>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  );
}