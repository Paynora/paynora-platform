import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import Card from '../../components/Card';
import {
  listApiKeys,
  listPaymentRequests,
  PaymentRequest,
} from '../../features/merchants/merchantApi';

export default function MerchantOverview() {
  const { merchantId } = useParams();
  const [prs, setPrs] = useState<PaymentRequest[]>([]);
  const [keyCount, setKeyCount] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!merchantId) return;
    Promise.all([listPaymentRequests(merchantId), listApiKeys(merchantId)])
      .then(([p, k]) => {
        setPrs(p.data);
        setKeyCount(k.data.filter((x) => !x.revoked_at).length);
      })
      .finally(() => setLoading(false));
  }, [merchantId]);

  const pending = prs.filter((p) => p.status === 'pending').length;
  const completed = prs.filter((p) => p.status === 'completed').length;

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-white">Merchant Overview</h1>
      <div className="grid gap-4 md:grid-cols-4">
        <Card><p className="text-sm text-white/60">Payment requests</p><p className="mt-2 text-3xl font-bold text-white">{loading ? '—' : prs.length}</p></Card>
        <Card><p className="text-sm text-white/60">Pending</p><p className="mt-2 text-3xl font-bold text-cyan-400">{loading ? '—' : pending}</p></Card>
        <Card><p className="text-sm text-white/60">Completed</p><p className="mt-2 text-3xl font-bold text-cyan-400">{loading ? '—' : completed}</p></Card>
        <Card><p className="text-sm text-white/60">Active API keys</p><p className="mt-2 text-3xl font-bold text-white">{loading ? '—' : keyCount}</p></Card>
      </div>
    </div>
  );
}
