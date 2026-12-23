import { Suspense, lazy, useMemo, useState } from 'react';
import { PageHead } from '@/components/layout/PageHead';
import { Loading, Modal, SampleNote } from '@/components/ui';
import type { HeritageItem } from '@/data/types';
import { useSeen } from '@/hooks/useSeen';
import { useService } from '@/hooks/useService';
import { useL, useT } from '@/i18n';
import { heritageArt } from '@/lib/heritageArt';
import { svgUrl } from '@/lib/kashi';
import { getHeritage } from '@/services/catalogue';
import { useSearchParams } from 'react-router-dom';

const ZoomViewer = lazy(() => import('@/features/ZoomViewer'));
const kinds = ['', 'manuscript', 'poetry', 'folk', 'photo'] as const;
function Thumb({ item }: { item: HeritageItem }) {
  const [ref, near] = useSeen<HTMLSpanElement>('300px');
  const image = useMemo(() => (near ? svgUrl(heritageArt(item)) : undefined), [near, item]);
  return (
    <span
      ref={ref}
      aria-hidden
      className="block aspect-[4/5] bg-sunken bg-cover transition-transform duration-1000 ease-(--ease) group-hover:scale-105"
      style={{ backgroundImage: image }}
    />
  );
}
export default function Heritage() {
  const { t } = useT();
  const l = useL();
  const { data } = useService(getHeritage);
  const [kind, setKind] = useState<(typeof kinds)[number]>('');
  const [params, setParams] = useSearchParams();
  const item = data?.find((x) => x.id === params.get('item'));
  const rows = data?.filter((x) => !kind || x.type === kind);
  const step = (d: number) =>
    rows?.length &&
    item &&
    setParams({ item: rows[(rows.indexOf(item) + d + rows.length) % rows.length].id }, { replace: true });
  return (
    <>
      <PageHead page="heritage" />
      <div className="wrap">
        <div role="group" aria-label={t('heritage.kind')} className="flex flex-wrap gap-2">
          {kinds.map((k) => (
            <button
              key={k}
              type="button"
              className="chip"
              aria-pressed={kind === k}
              onClick={() => setKind(k)}
            >
              {t(k ? `heritage.${k}` : 'common.all')}
            </button>
          ))}
        </div>
        {!data && <Loading className="mt-8 h-96" />}
        <ul className="mt-8 columns-1 gap-7 sm:columns-2 lg:columns-3 xl:columns-4">
          {rows?.map((x, i) => (
            <li
              key={x.id}
              className="mb-8 break-inside-avoid"
              style={{ paddingTop: i % 5 === 2 ? '2.5rem' : 0 }}
            >
              <button
                type="button"
                className="group block w-full text-start"
                onClick={() => setParams({ item: x.id }, { replace: true })}
              >
                <span className="block overflow-hidden rounded-sm border">
                  <Thumb item={x} />
                </span>
                <span className="font-display mt-3 block text-xl leading-snug">{l(x.title)}</span>
                <span className="text-sm text-muted">
                  {t(`heritage.${x.type}`)}, <bdi lang="en">{x.date}</bdi>
                </span>
              </button>
            </li>
          ))}
        </ul>
        <SampleNote>{t('heritage.sample')}</SampleNote>
      </div>
      <Modal
        open={!!item}
        onClose={() => setParams({}, { replace: true })}
        title={item ? l(item.title) : ''}
        className="w-[min(97vw,72rem)]"
      >
        {item && (
          <>
            <Suspense fallback={<Loading className="h-[62vh]" />}>
              <ZoomViewer item={item} label={`${l(item.title)}. ${l(item.description)}`} />
            </Suspense>
            <div className="mt-4 flex flex-wrap items-start justify-between gap-4">
              <div className="prose-w">
                <p>{l(item.description)}</p>
                <p className="text-sm text-muted">{t('heritage.hint')}</p>
              </div>
              <div className="flex gap-2">
                <button type="button" className="btn btn-ghost btn-sm" onClick={() => step(-1)}>
                  {t('common.previous')}
                </button>
                <button type="button" className="btn btn-ghost btn-sm" onClick={() => step(1)}>
                  {t('common.next')}
                </button>
              </div>
            </div>
          </>
        )}
      </Modal>
    </>
  );
}
