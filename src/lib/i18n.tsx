import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { locales, Locale, Translations, localeNames } from '../locales';

interface I18nContextValue {
  locale: Locale;
  setLocale: (l: Locale) => void;
  t: Translations;
  locales: typeof locales;
  localeNames: Record<Locale, string>;
}

const I18nContext = createContext<I18nContextValue | null>(null);

const STORAGE_KEY = 'paynora_locale';

function getInitialLocale(): Locale {
  try {
    const saved = localStorage.getItem(STORAGE_KEY) as Locale | null;
    if (saved && saved in locales) return saved;
  } catch {
    // ignore storage errors
  }
  return 'en';
}

export function I18nProvider({ children }: { children: ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>(getInitialLocale);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, locale);
    } catch {
      // ignore
    }
    document.documentElement.lang =
      locale === 'hy' ? 'hy' : locale === 'hiLatn' ? 'hi-Latn' : 'en';
  }, [locale]);

  const value: I18nContextValue = {
    locale,
    setLocale: setLocaleState,
    t: locales[locale],
    locales,
    localeNames,
  };

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n() {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error('useI18n must be used within I18nProvider');
  return ctx;
}
