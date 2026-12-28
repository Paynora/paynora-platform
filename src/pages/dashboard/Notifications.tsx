import Card from '../../components/Card';

export default function Notifications() {
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-white">Notifications</h1>
      <Card>
        <p className="text-sm text-white/60">
          You have no notifications yet. Notifications will appear here when you
          receive credits, transfers, or account events.
        </p>
      </Card>
    </div>
  );
}
