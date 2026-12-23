import { useEffect, useRef, useState } from 'react';
import { MyShell, useUser } from '@/components/layout/MyShell';
import { Empty, Field, KashiStar, SampleNote, Status, T } from '@/components/ui';
import { toast } from '@/components/ui/toast';
import { useService } from '@/hooks/useService';
import { useLang, useT } from '@/i18n';
import { formatDate } from '@/lib/time';
import { decideThesis, getThesis, getThesisQueue, startThesis, submitThesis } from '@/services/community';
import type { ThesisStage } from '@/services/db';

const stages: ThesisStage[] = ['draft', 'similarity', 'supervisor', 'deposit', 'done'];
export function ThesisQueue() {
  const user = useUser();
  const { t } = useT();
  const { data } = useService(() => getThesisQueue(user), [user.id]);
  if (!data) return null;
  if (!data.length) return <Empty title={t('thesis.queueEmpty')} />;
  return (
    <ul className="divide-y border-y">
      {data.map((x) => (
        <li key={x.userId} className="flex flex-wrap items-center gap-x-5 gap-y-3 py-5">
          <div className="min-w-60 grow basis-0">
            <p className="font-display text-xl">
              <T>{x.title}</T>
            </p>
            <p className="text-sm text-muted">
              {x.name}, {t(`thesis.${x.stage}`)}
              {x.similarity !== null && `, ${t('thesis.score', { n: x.similarity })}`}
            </p>
          </div>
          <button
            type="button"
            className="btn btn-sm"
            onClick={() => void decideThesis(x.userId, true).then(() => toast(t('thesis.moved')))}
          >
            {t(`thesis.do.${x.stage}`)}
          </button>
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={() => void decideThesis(x.userId, false).then(() => toast(t('thesis.sentBack')))}
          >
            {t('thesis.return')}
          </button>
        </li>
      ))}
    </ul>
  );
}
export default function Thesis() {
  const { t } = useT();
  const lang = useLang();
  const user = useUser();
  const { data: x } = useService(() => getThesis(user.id), [user.id]);
  const [title, setTitle] = useState('');
  const at = x ? stages.indexOf(x.stage) : 0;
  // The line draws itself to the current stage, on arrival and after each approval.
  const line = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const id = requestAnimationFrame(() =>
      line.current?.style.setProperty('--done', String(at / (stages.length - 1))),
    );
    return () => cancelAnimationFrame(id);
  }, [at, x]);
  if (user.role !== 'student')
    return (
      <MyShell page="thesis">
        <h2 className="mb-5 text-3xl!">{t('thesis.queue')}</h2>
        <ThesisQueue />
      </MyShell>
    );
  return (
    <MyShell page="thesis">
      {x === null && (
        <form
          className="card max-w-2xl p-6"
          onSubmit={(e) => {
            e.preventDefault();
            void startThesis(user.id, title);
          }}
        >
          <h2 className="mb-4 text-3xl!">{t('thesis.start')}</h2>
          <Field label={t('thesis.title')}>
            {(p) => (
              <input
                {...p}
                required
                minLength={5}
                dir="auto"
                className="field"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />
            )}
          </Field>
          <button className="btn mt-5">{t('thesis.begin')}</button>
        </form>
      )}
      {x && (
        <>
          <h2>
            <T>{x.title}</T>
          </h2>
          <ol className="relative mt-12 grid gap-8 md:grid-cols-5 md:gap-4">
            <span
              ref={line}
              aria-hidden
              className="absolute start-6 top-0 h-full w-1 bg-line [--done:0] after:absolute after:inset-0 after:origin-top after:scale-y-(--done) after:bg-turquoise after:transition-transform after:duration-1500 after:ease-(--ease) md:start-[10%] md:top-6 md:h-1 md:w-4/5 md:after:origin-left md:after:scale-x-(--done) md:after:scale-y-100 rtl:md:after:origin-right"
            />
            {stages.map((s, i) => (
              <li
                key={s}
                aria-current={i === at ? 'step' : undefined}
                className="relative flex gap-5 md:flex-col md:items-center md:text-center"
              >
                <span
                  className={`grid size-12 shrink-0 place-items-center rounded-full border-2 transition-colors duration-700 ${i < at || x.stage === 'done' ? 'border-turquoise bg-turquoise' : i === at ? 'border-saffron bg-bg' : 'border-(--line-strong) bg-bg'}`}
                >
                  {i <= at ? (
                    <KashiStar
                      className={`size-8 ${i === at && x.stage !== 'done' ? 'animate-[spin-slow_9s_linear_infinite]' : ''}`}
                    />
                  ) : (
                    <span className="call">{i + 1}</span>
                  )}
                </span>
                <div>
                  <p className="font-display text-xl">{t(`thesis.${s}`)}</p>
                  <p className="text-sm text-muted">{t(`thesis.${s}Text`)}</p>
                </div>
              </li>
            ))}
          </ol>
          <div className="mt-12 grid gap-10 lg:grid-cols-2">
            <section aria-labelledby="now" className="card p-6">
              <h3 id="now" className="text-2xl!">
                {t('thesis.now')}
              </h3>
              <p className="mt-2">
                {t(
                  x.waiting
                    ? `thesis.wait.${x.stage}`
                    : x.stage === 'done'
                      ? 'thesis.wait.done'
                      : 'thesis.wait.draft',
                )}
              </p>
              {x.similarity !== null && (
                <p className="mt-3">
                  <Status tone="ok">{t('thesis.score', { n: x.similarity })}</Status>
                </p>
              )}
              {x.stage === 'draft' && (
                <button
                  type="button"
                  className="btn mt-5"
                  onClick={() => void submitThesis(user.id).then(() => toast(t('thesis.submitted')))}
                >
                  {t('thesis.submit')}
                </button>
              )}
              {x.waiting && <p className="mt-4 text-sm text-muted">{t('thesis.demoHint')}</p>}
            </section>
            <section aria-labelledby="log">
              <h3 id="log" className="text-2xl!">
                {t('thesis.log')}
              </h3>
              <ul className="mt-3 divide-y border-y">
                {[...x.log].reverse().map((l) => (
                  <li key={l.at + l.key} className="flex justify-between gap-4 py-3">
                    <span>{t(`thesis.log_.${l.key}`)}</span>
                    <span className="text-muted">{formatDate(l.at, lang)}</span>
                  </li>
                ))}
              </ul>
            </section>
          </div>
          <SampleNote className="mt-8">{t('thesis.sample')}</SampleNote>
        </>
      )}
    </MyShell>
  );
}
