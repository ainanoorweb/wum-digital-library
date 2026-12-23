import { useCallback, useEffect, useRef, useState } from 'react';
import { isNastaliq } from '@/lib/text';

/** Read-aloud over the Web Speech API: speaks a list of passages and reports which one is being read. */
export function useSpeech() {
  const supported = typeof window !== 'undefined' && 'speechSynthesis' in window;
  const [index, setIndex] = useState<number | null>(null);
  const run = useRef(0);
  const stop = useCallback(() => {
    run.current++;
    if (supported) speechSynthesis.cancel();
    setIndex(null);
  }, [supported]);
  const speak = useCallback(
    (passages: string[], from = 0, rate = 0.95) => {
      if (!supported) return;
      speechSynthesis.cancel();
      const id = ++run.current;
      const next = (i: number) => {
        if (id !== run.current) return;
        if (i >= passages.length) return setIndex(null);
        setIndex(i);
        const u = new SpeechSynthesisUtterance(passages[i]);
        const lang = isNastaliq(passages[i]) ? 'ur' : 'en';
        const voice = speechSynthesis.getVoices().find((v) => v.lang.toLowerCase().startsWith(lang));
        u.lang = lang === 'ur' ? 'ur-PK' : 'en-GB';
        if (voice) u.voice = voice;
        u.rate = rate;
        u.onend = () => next(i + 1);
        u.onerror = () => id === run.current && setIndex(null);
        speechSynthesis.speak(u);
      };
      next(from);
    },
    [supported],
  );
  useEffect(() => stop, [stop]);
  return { supported, index, speaking: index !== null, speak, stop };
}
