import { useState } from 'react';
import building from '@/assets/library/building.webp';
import collection from '@/assets/library/collection.webp';
import desk from '@/assets/library/desk.webp';
import journals from '@/assets/library/journals.webp';
import lab from '@/assets/library/lab.webp';
import newspapers from '@/assets/library/newspapers.webp';
import reading from '@/assets/library/reading.webp';
import stacks from '@/assets/library/stacks.webp';
import theses from '@/assets/library/theses.webp';
import { InkReveal } from '@/components/motion';
import { Modal } from '@/components/ui';
import { useT } from '@/i18n';

/** The university's own photographs, from the gallery on its Central Library page. */
const photos = [
  ['building', building],
  ['reading', reading],
  ['stacks', stacks],
  ['collection', collection],
  ['journals', journals],
  ['desk', desk],
  ['theses', theses],
  ['newspapers', newspapers],
  ['lab', lab],
] as const;

export function Gallery() {
  const { t } = useT();
  const [at, setAt] = useState<number | null>(null);
  const move = (by: number) => setAt((i) => (i === null ? i : (i + by + photos.length) % photos.length));
  const shown = at === null ? null : photos[at];
  return (
    <section aria-labelledby="gallery-h" className="wrap py-16 md:py-24">
      <InkReveal id="gallery-h">{t('gallery.title')}</InkReveal>
      <p className="mt-3 max-w-[56ch] text-lg">{t('gallery.text')}</p>
      <ul className="mt-8 grid grid-cols-2 gap-2 md:grid-cols-4 md:gap-3">
        {photos.map(([key, src], i) => (
          <li key={key} className={i === 0 ? 'col-span-2 row-span-2' : ''}>
            <button
              type="button"
              onClick={() => setAt(i)}
              aria-label={t('gallery.open', { name: t(`gallery.${key}`) })}
              className="group relative block size-full overflow-hidden rounded-md bg-ink"
            >
              <img
                src={src}
                alt=""
                width={500}
                height={350}
                loading="lazy"
                decoding="async"
                className="aspect-[10/7] size-full object-cover transition-transform duration-700 ease-(--ease) group-hover:scale-105 group-focus-visible:scale-105"
              />
              <span
                className={`absolute inset-x-0 bottom-0 bg-ink/85 px-3 py-1.5 text-start font-semibold text-parchment ${i === 0 ? 'text-base md:px-4 md:py-2.5 md:text-lg' : 'text-sm'}`}
              >
                {t(`gallery.${key}`)}
              </span>
            </button>
          </li>
        ))}
      </ul>
      <p className="mt-3 text-sm text-muted">{t('gallery.credit')}</p>
      <Modal
        open={shown !== null}
        onClose={() => setAt(null)}
        title={shown ? t(`gallery.${shown[0]}`) : ''}
        className="w-[min(94vw,50rem)]"
      >
        {shown && (
          <>
            <img
              src={shown[1]}
              alt={t(`gallery.${shown[0]}`)}
              className="max-h-[62dvh] w-full rounded-sm bg-ink object-contain"
            />
            <div className="mt-4 flex items-center justify-between gap-3">
              <p className="call" aria-live="polite">
                {at! + 1} / {photos.length}
              </p>
              <div className="flex gap-2">
                <button type="button" className="btn btn-ghost btn-sm" onClick={() => move(-1)}>
                  {t('common.previous')}
                </button>
                <button type="button" className="btn btn-ghost btn-sm" onClick={() => move(1)}>
                  {t('common.next')}
                </button>
              </div>
            </div>
          </>
        )}
      </Modal>
    </section>
  );
}
