import { AnimatePresence, motion } from 'motion/react';
import { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { PageHead } from '@/components/layout/PageHead';
import { Empty, KashiStar, Loading, Modal, SampleNote, Status, T } from '@/components/ui';
import { useSubjects } from '@/components/ui/BookCard';
import { useService } from '@/hooks/useService';
import { useL, useT } from '@/i18n';
import { useMotionOk } from '@/lib/prefs';
import { textAttrs } from '@/lib/text';
import { getResearch, getTheses } from '@/services/catalogue';

const kinds = ['', 'thesis', 'paper', 'alumna'] as const;
export default function HerResearch() {
  const { t } = useT();
  const l = useL();
  const ok = useMotionOk();
  const [params, setParams] = useSearchParams();
  const { list, name, color } = useSubjects();
  const { data: theses } = useService(getTheses);
  const { data: research } = useService(getResearch);
  const [kind, setKind] = useState<(typeof kinds)[number]>('');
  const [dept, setDept] = useState('');
  const all = useMemo(() => {
    if (!theses || !research) return null;
    const a = theses.map((x) => ({
      id: x.id,
      kind: 'thesis' as const,
      title: x.title,
      author: x.author,
      subject: x.subject,
      year: x.year,
      note: x.degree,
    }));
    const b = research.map((x) => ({
      id: x.id,
      kind: x.type,
      title: x.title,
      author: x.author,
      subject: x.subject,
      year: x.year,
      note: l(x.note),
    }));
    // Weave the three kinds together so the wall is mixed from the first row.
    return [...a, ...b].sort(
      (x, y) =>
        ((x.id.charCodeAt(2) * 7 + x.id.charCodeAt(3) * 13) % 17) -
        ((y.id.charCodeAt(2) * 7 + y.id.charCodeAt(3) * 13) % 17),
    );
  }, [theses, research, l]);
  const rows = all?.filter((x) => (!kind || x.kind === kind) && (!dept || x.subject === dept));
  const openId = params.get('item');
  const thesis = theses?.find((x) => x.id === openId);
  const open = (id: string | null) => setParams(id ? { item: id } : {}, { replace: true });
  return (
    <>
      <div className="bg-rosewood text-white [--muted:#fff]">
        <PageHead page="herResearch" />
      </div>
      <div className="wrap py-10">
        <div className="flex flex-wrap items-end justify-between gap-5">
          <div role="group" aria-label={t('her.kind')} className="flex flex-wrap gap-2">
            {kinds.map((k) => (
              <button
                key={k}
                type="button"
                className="chip"
                aria-pressed={kind === k}
                onClick={() => setKind(k)}
              >
                {t(k ? `her.${k}` : 'common.all')}
              </button>
            ))}
          </div>
          <label className="w-full sm:w-72">
            <span className="label">{t('her.dept')}</span>
            <select className="field" value={dept} onChange={(e) => setDept(e.target.value)}>
              <option value="">{t('common.all')}</option>
              {list.map((s) => (
                <option key={s.id} value={s.id}>
                  {l(s.name)}
                </option>
              ))}
            </select>
          </label>
        </div>
        <p role="status" className="mt-4 text-muted">
          {t('search.count', { count: rows?.length ?? 0 })}
        </p>
        {!rows && <Loading className="mt-6 h-96" />}
        {rows?.length === 0 && (
          <div className="mt-6">
            <Empty title={t('her.none')} />
          </div>
        )}
        <ul className="mt-5 grid grid-flow-dense auto-rows-[minmax(11rem,auto)] gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <AnimatePresence mode="popLayout" initial={false}>
            {rows?.map((x, i) => {
              const big = x.kind === 'alumna';
              const wide = !big && x.title.length > 62;
              return (
                <motion.li
                  key={x.id}
                  layout={ok ? 'position' : false}
                  initial={ok ? { opacity: 0, scale: 0.92 } : false}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={ok ? { opacity: 0, scale: 0.9 } : undefined}
                  transition={{
                    duration: ok ? 0.45 : 0,
                    ease: [0.16, 1, 0.3, 1],
                    delay: ok ? (i % 12) * 0.02 : 0,
                  }}
                  className={`relative flex flex-col overflow-hidden rounded-md ${big ? 'bg-rosewood p-6 text-white sm:col-span-2' : `card p-5 ${wide ? 'sm:col-span-2' : ''}`}`}
                >
                  {big && (
                    <KashiStar
                      className="absolute -end-10 -bottom-14 size-48 opacity-35"
                      colors={['#6d2242', '#A8436A', '#6d2242', '#E9A93B']}
                    />
                  )}
                  {!big && (
                    <span
                      aria-hidden
                      className="absolute inset-y-0 start-0 w-1.5"
                      style={{ background: color(x.subject) }}
                    />
                  )}
                  <p className={`text-sm ${big ? '' : 'text-muted'}`}>
                    {t(`her.${x.kind}`)}, <span className="call">{x.year}</span>
                  </p>
                  <h2 className={big ? 'mt-2 text-3xl!' : 'mt-2 text-[1.25rem]! leading-snug!'}>
                    {x.kind === 'thesis' ? (
                      <button
                        type="button"
                        onClick={() => open(x.id)}
                        className="text-start after:absolute after:inset-0 hover:underline"
                      >
                        <T>{x.title}</T>
                      </button>
                    ) : (
                      <T>{big ? x.author : x.title}</T>
                    )}
                  </h2>
                  <p className={`relative mt-auto pt-3 ${big ? '' : 'text-sm text-muted'}`}>
                    {big ? (
                      <>
                        <T>{x.title}</T>. {x.note}
                      </>
                    ) : (
                      <>
                        <T>{x.author}</T>, {name(x.subject)}
                      </>
                    )}
                  </p>
                </motion.li>
              );
            })}
          </AnimatePresence>
        </ul>
        <SampleNote className="mt-8">{t('her.sample')}</SampleNote>
      </div>
      <Modal open={!!thesis} onClose={() => open(null)} title={thesis?.title ?? ''}>
        {thesis && (
          <>
            <dl className="grid gap-2 border-y py-4 sm:grid-cols-2">
              {(
                [
                  ['author', thesis.author],
                  ['supervisor', thesis.supervisor],
                  ['degree', `${thesis.degree}, ${thesis.year}`],
                  ['dept', name(thesis.subject)],
                ] as const
              ).map(([k, v]) => (
                <div key={k} className="grid grid-cols-[7rem_1fr]">
                  <dt className="text-muted">{t(`her.${k}`)}</dt>
                  <dd>{v}</dd>
                </div>
              ))}
            </dl>
            <h3 className="mt-5">{t('her.abstract')}</h3>
            <p className="mt-2" {...textAttrs(thesis.abstract)}>
              {thesis.abstract}
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-4">
              {thesis.fullText ? (
                <Link to={`/my/reader/${thesis.id}`} className="btn">
                  {t('her.readFull')}
                </Link>
              ) : (
                <Status tone="gold">{t('her.abstractOnly')}</Status>
              )}
              <p className="text-sm text-muted">{t(thesis.fullText ? 'her.fullNote' : 'her.abstractNote')}</p>
            </div>
          </>
        )}
      </Modal>
    </>
  );
}
