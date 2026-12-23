import { useState } from 'react';
import { useT } from '@/i18n';
import { defaults, setPrefs, usePrefs, type Prefs } from '@/lib/prefs';
import { useSpeech } from '@/hooks/useSpeech';
import { Modal } from '../ui';

const switches: (keyof Prefs)[] = ['readable', 'contrast', 'focus', 'reduceMotion', 'lite'];

/** The accessibility controls; also shown in full on the /accessibility page. */
export function AccessControls() {
  const { t } = useT();
  const prefs = usePrefs();
  const speech = useSpeech();
  const [hidden, setHidden] = useState(false);
  const readPage = () => {
    if (speech.speaking) return speech.stop();
    const blocks = [...document.querySelectorAll<HTMLElement>('main :is(h1,h2,h3,p,li)')]
      .filter(
        (e) => !e.closest('[aria-hidden],dialog') && !e.querySelector('p,li,h1,h2,h3') && e.offsetParent,
      )
      .map((e) => e.innerText.trim());
    const text = blocks.filter((x) => x.length > 1);
    setHidden(!text.length);
    speech.speak(text);
  };
  return (
    <div className="grid gap-6">
      <fieldset>
        <legend className="label">{t('access.size')}</legend>
        <div className="grid grid-cols-4 gap-2">
          {([0, 1, 2, 3] as const).map((n) => (
            <button
              key={n}
              type="button"
              className="chip h-12 justify-center"
              aria-pressed={prefs.textSize === n}
              aria-label={t(`access.size${n}`)}
              onClick={() => setPrefs({ textSize: n })}
              style={{ fontSize: `${14 + n * 4}px` }}
            >
              {prefs.lang === 'ur' ? 'ا' : 'A'}
            </button>
          ))}
        </div>
      </fieldset>
      <ul className="divide-y border-y">
        {switches.map((k) => (
          <li key={k}>
            <label className="flex cursor-pointer items-center justify-between gap-6 py-3">
              <span>
                <span className="block font-semibold">{t(`access.${k}`)}</span>
                <span className="block text-sm text-muted">{t(`access.${k}Text`)}</span>
              </span>
              <input
                type="checkbox"
                role="switch"
                checked={prefs[k] as boolean}
                onChange={(e) => setPrefs({ [k]: e.target.checked })}
                className="peer sr-only"
              />
              <span
                aria-hidden
                className="relative h-7 w-12 shrink-0 rounded-full border-2 border-(--line-strong) transition-colors after:absolute after:start-0.5 after:top-0.5 after:size-5 after:rounded-full after:bg-text after:transition-transform peer-checked:border-ok peer-checked:bg-ok peer-checked:after:translate-x-5 peer-checked:after:bg-bg peer-focus-visible:outline-3 peer-focus-visible:outline-offset-3 peer-focus-visible:outline-(--focus) rtl:peer-checked:after:-translate-x-5"
              />
            </label>
          </li>
        ))}
      </ul>
      <div className="flex flex-wrap gap-3">
        <button type="button" className="btn" onClick={readPage} disabled={!speech.supported}>
          {t(speech.speaking ? 'access.stop' : 'access.read')}
        </button>
        <button
          type="button"
          className="btn btn-ghost"
          onClick={() => setPrefs({ ...defaults(), lang: prefs.lang, theme: prefs.theme })}
        >
          {t('access.reset')}
        </button>
      </div>
      {(!speech.supported || hidden) && <p className="text-sm text-muted">{t('access.noSpeech')}</p>}
    </div>
  );
}
export function AccessPanel({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { t } = useT();
  return (
    <Modal open={open} onClose={onClose} title={t('nav.accessibility')} className="w-[min(94vw,32rem)]">
      <AccessControls />
    </Modal>
  );
}
