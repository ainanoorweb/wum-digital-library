import { ExternalLink, Play } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { InkReveal } from '@/components/motion';
import { KashiStar } from '@/components/ui';
import { anthemVideoId } from '@/config/library';
import { useT } from '@/i18n';
import { tileField } from '@/lib/kashi';

/** Nothing is requested from YouTube until the visitor presses play. */
export function Anthem() {
  const { t } = useT();
  const [playing, setPlaying] = useState(false);
  const frame = useRef<HTMLIFrameElement>(null);
  useEffect(() => {
    if (playing) frame.current?.focus();
  }, [playing]);
  return (
    <section aria-labelledby="anthem-h" className="on-ink py-16 md:py-24">
      <div className="wrap grid items-center gap-8 lg:grid-cols-[1fr_1.5fr] lg:gap-14">
        <div>
          <InkReveal id="anthem-h">{t('anthem.title')}</InkReveal>
          <p className="mt-4 max-w-[44ch] text-lg">{t('anthem.text')}</p>
          <a
            href={`https://www.youtube.com/watch?v=${anthemVideoId}`}
            target="_blank"
            rel="noreferrer"
            className="link mt-5 inline-flex items-center gap-2 font-semibold"
          >
            {t('anthem.link')}
            <ExternalLink aria-hidden className="size-4" />
            <span className="sr-only">{t('common.newTab')}</span>
          </a>
          <p className="mt-3 text-sm text-muted">{t('anthem.note')}</p>
        </div>
        <div className="relative aspect-video overflow-hidden rounded-md border border-white/20 bg-cobalt">
          {playing ? (
            <iframe
              ref={frame}
              src={`https://www.youtube-nocookie.com/embed/${anthemVideoId}?autoplay=1&rel=0`}
              title={t('anthem.video')}
              allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
              referrerPolicy="strict-origin-when-cross-origin"
              className="absolute inset-0 size-full border-0"
            />
          ) : (
            <button
              type="button"
              onClick={() => setPlaying(true)}
              className="group absolute inset-0 flex size-full flex-col items-center justify-center gap-4 text-white"
              style={{ backgroundImage: tileField('#ffffff', 0.16), backgroundSize: '160px' }}
            >
              <span className="relative grid place-items-center transition-transform duration-500 ease-(--ease) group-hover:scale-110">
                <KashiStar className="size-28 md:size-36" />
                <span className="absolute grid size-14 place-items-center rounded-full bg-saffron text-ink md:size-16">
                  <Play aria-hidden className="ms-0.5 size-7 fill-current" />
                </span>
              </span>
              <span className="font-display text-xl md:text-2xl">{t('anthem.play')}</span>
            </button>
          )}
        </div>
      </div>
    </section>
  );
}
