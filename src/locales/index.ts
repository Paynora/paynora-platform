import en from './en';
import hy from './hy';
import hiLatn from './hiLatn';

export type Locale = 'en' | 'hy' | 'hiLatn';
export type Translations = typeof en;

export const locales: Record<Locale, Translations> = {
  en,
  hy,
  hiLatn,
};

export const localeNames: Record<Locale, string> = {
  en: 'English',
  hy: 'Հայերեն',
  hiLatn: 'हिन्दी (Latin)',
};
