import { useI18n } from '../lib/i18n';
import { Locale } from '../locales';

export default function LanguageSelector() {
  const { locale, setLocale, localeNames } = useI18n();
  return (
    <select
      value={locale}
      onChange={(e) => setLocale(e.target.value as Locale)}
      className="rounded-lg border border-white/10 bg-white/5 px-2 py-1 text-sm text-white outline-none"
      aria-label="Language"
    >
      {(Object.keys(localeNames) as Locale[]).map((l) => (
        <option key={l} value={l} className="bg-navy">
          {localeNames[l]}
        </option>
      ))}
    </select>
  );
}
