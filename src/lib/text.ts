const ARABIC_TO_URDU: Record<string, string> = {
  ي: 'ی',
  ى: 'ی',
  ك: 'ک',
  ه: 'ہ',
  ة: 'ہ',
  أ: 'ا',
  إ: 'ا',
  ٱ: 'ا',
  ؤ: 'و',
};

/** Folds case, diacritics and Arabic/Urdu keyboard variants so "كتاب" finds "کتاب". */
export function normalise(input: string): string {
  return input
    .normalize('NFD')
    .replace(/[\u0300-\u036f\u0610-\u061a\u064b-\u065f\u0670\u0640\u200c-\u200f]/g, '')
    .normalize('NFC')
    .replace(/[يىكهةأإٱؤ]/g, (c) => ARABIC_TO_URDU[c] ?? c)
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();
}
export const isNastaliq = (s: string) => /[\u0600-\u06FF]/.test(s);
/** lang and dir attributes for a string that may not match the interface language. */
export const textAttrs = (s: string) =>
  isNastaliq(s) ? { lang: 'ur', dir: 'rtl' as const } : { lang: 'en', dir: 'ltr' as const };
