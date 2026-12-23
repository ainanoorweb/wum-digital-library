import { useState } from 'react';
import { PageHead } from '@/components/layout/PageHead';
import { Field, Loading, Modal, SampleNote, Status, T } from '@/components/ui';
import { Cover, useSubjects } from '@/components/ui/BookCard';
import { toast } from '@/components/ui/toast';
import type { WishItem } from '@/data/types';
import { useService } from '@/hooks/useService';
import { useT } from '@/i18n';
import { formatNumber } from '@/lib/time';
import { getWishlist, pledge } from '@/services/catalogue';

export default function Gift() {
  const { t } = useT();
  const { name } = useSubjects();
  const { data } = useService(getWishlist);
  const [wish, setWish] = useState<WishItem | null>(null);
  const [who, setWho] = useState('');
  const [note, setNote] = useState('');
  const pledged = data?.filter((w) => w.status === 'pledged').length ?? 0;
  const total = data?.length ?? 1;
  return (
    <>
      <PageHead page="gift" />
      <div className="wrap">
        <div className="mb-10">
          <p className="font-semibold">{t('gift.progress', { n: pledged, total })}</p>
          <div
            role="progressbar"
            aria-label={t('gift.title')}
            aria-valuenow={pledged}
            aria-valuemin={0}
            aria-valuemax={total}
            className="mt-2 flex gap-1.5"
          >
            {Array.from({ length: total }, (_, i) => (
              <span
                key={i}
                className={`h-4 grow rounded-[2px] border transition-colors duration-700 ${i < pledged ? 'border-saffron bg-saffron' : 'border-(--line-strong)'}`}
              />
            ))}
          </div>
        </div>
        {!data && <Loading className="h-96" />}
        <ul className="grid gap-x-7 gap-y-12 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-5">
          {data?.map((w) => (
            <li key={w.id} className="flex flex-col">
              <Cover book={w} className={`w-full max-w-52 ${w.status === 'pledged' ? 'opacity-45' : ''}`} />
              <h2 className="mt-4 text-xl!">
                <T>{w.title}</T>
              </h2>
              <p className="text-sm text-muted">
                <T>{w.author}</T>, {name(w.subject)}
              </p>
              <p className="mt-1">
                <span className="call">Rs {formatNumber(w.price)}</span>
                <span className="block text-sm text-muted">{t('gift.wanted', { n: w.wantedBy })}</span>
              </p>
              <div className="mt-auto pt-3">
                {w.status === 'open' ? (
                  <button type="button" className="btn btn-sm" onClick={() => setWish(w)}>
                    {t('gift.pledge')}
                    <span className="sr-only">: {w.title}</span>
                  </button>
                ) : (
                  <Status tone="ok">{t('gift.pledged')}</Status>
                )}
              </div>
            </li>
          ))}
        </ul>
        <SampleNote className="mt-10">{t('gift.sample')}</SampleNote>
      </div>
      <Modal
        open={!!wish}
        onClose={() => setWish(null)}
        title={t('gift.formTitle')}
        className="w-[min(94vw,34rem)]"
      >
        {wish && (
          <form
            className="grid gap-5"
            onSubmit={(e) => {
              e.preventDefault();
              void pledge(wish.id, who, note).then(() => {
                setWish(null);
                setNote('');
                toast(t('gift.thanks'));
              });
            }}
          >
            <p className="font-display text-2xl">
              <T>{wish.title}</T>
            </p>
            <Field label={t('gift.name')}>
              {(p) => (
                <input
                  {...p}
                  required
                  className="field"
                  dir="auto"
                  autoComplete="name"
                  value={who}
                  onChange={(e) => setWho(e.target.value)}
                />
              )}
            </Field>
            <Field label={t('gift.note')} hint={t('gift.noteHint')}>
              {(p) => (
                <textarea
                  {...p}
                  className="field"
                  dir="auto"
                  maxLength={240}
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                />
              )}
            </Field>
            <p className="text-sm text-muted">{t('gift.noPayment')}</p>
            <button className="btn btn-saffron justify-self-start">{t('gift.confirm')}</button>
          </form>
        )}
      </Modal>
    </>
  );
}
