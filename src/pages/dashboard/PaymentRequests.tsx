import Card from '../../components/Card';
import LanguageSelector from '../../components/LanguageSelector';

export default function Settings() {
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-white">Settings</h1>
      <Card className="max-w-xl">
        <h2 className="mb-2 text-lg font-semibold text-white">Language</h2>
        <p className="mb-3 text-sm text-white/60">
          Choose your preferred language.
        </p>
        <LanguageSelector />
      </Card>
    </div>
  );
}
