import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Lang } from '@/data/types';

export interface Prefs {
  lang: Lang;
  theme: 'light' | 'dark';
  lite: boolean;
  reduceMotion: boolean;
  textSize: 0 | 1 | 2 | 3;
  readable: boolean;
  contrast: boolean;
  focus: boolean;
}
const mq = (q: string) => typeof matchMedia !== 'undefined' && matchMedia(q).matches;
const saveData = () => (navigator as { connection?: { saveData?: boolean } }).connection?.saveData ?? false;

export const defaults = (): Prefs => ({
  lang: 'en',
  theme: mq('(prefers-color-scheme: dark)') ? 'dark' : 'light',
  lite: saveData(),
  reduceMotion: mq('(prefers-reduced-motion: reduce)'),
  textSize: 0,
  readable: false,
  contrast: mq('(prefers-contrast: more)'),
  focus: false,
});
export const usePrefs = create<Prefs>()(persist(defaults, { name: 'wum-library-prefs' }));
export const setPrefs = usePrefs.setState;
/** One switch for every animation: off for reduced motion (system or panel) and for Lite mode. */
export const useMotionOk = () => usePrefs((p) => !p.reduceMotion && !p.lite);
export const motionOk = () => !usePrefs.getState().reduceMotion && !usePrefs.getState().lite;

export function applyPrefs(p: Prefs) {
  const el = document.documentElement;
  el.lang = p.lang;
  el.dir = p.lang === 'ur' ? 'rtl' : 'ltr';
  el.dataset.theme = p.theme;
  el.classList.toggle('still', p.reduceMotion || p.lite);
  el.classList.toggle('lite', p.lite);
  el.classList.toggle('readable', p.readable);
  el.classList.toggle('contrast', p.contrast);
  el.classList.toggle('strong-focus', p.focus);
  el.style.fontSize = `${[100, 112.5, 125, 150][p.textSize]}%`;
  document
    .querySelector('meta[name="theme-color"]')
    ?.setAttribute('content', p.theme === 'dark' ? '#14162B' : '#F6F0E3');
}
if (typeof matchMedia !== 'undefined')
  matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change', (e) =>
    setPrefs({ reduceMotion: e.matches }),
  );
