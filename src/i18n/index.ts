import i18n from 'i18next';
import { initReactI18next, useTranslation } from 'react-i18next';
import type { L10n, Lang } from '@/data/types';
import { usePrefs } from '@/lib/prefs';
import en from './en.json';

/** English ships with the app; Urdu text loads only when someone switches. */
export async function loadLanguage(lang: Lang) {
  if (lang === 'ur' && !i18n.hasResourceBundle('ur', 'translation')) {
    const { default: ur } = await import('./ur.json');
    i18n.addResourceBundle('ur', 'translation', ur);
  }
  await i18n.changeLanguage(lang);
}
void i18n.use(initReactI18next).init({
  resources: { en: { translation: en } },
  lng: 'en',
  fallbackLng: 'en',
  initAsync: false,
  interpolation: { escapeValue: false },
});
export const useLang = () => usePrefs((p) => p.lang);
/** Picks the current language from a bilingual data field. */
export function useL() {
  const lang = useLang();
  return (v: L10n) => v[lang] || v.en;
}
export { useTranslation as useT };
export default i18n;
