import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { PageHead } from '@/components/layout/PageHead';
import { InkReveal } from '@/components/motion';
import { library } from '@/config/library';
import type { Campus } from '@/data/types';
import { PulsePanel } from '@/features/PulsePanel';
import { ShelfMap } from '@/features/ShelfMap';
import { Tour } from '@/features/Tour';
import { useT } from '@/i18n';
import { libraryClock } from '@/lib/time';

const clock = (m: number) =>
  `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
export default function Visit() {
  const { t } = useT();
  const [params, setParams] = useSearchParams();
  const [call, setCall] = useState(params.get('call') ?? '');
  const [campus, setCampus] = useState<Campus>(params.get('campus') === 'mattital' ? 'mattital' : 'katchery');
  const tt = library.timetable;
  const today = libraryClock(new Date()).day;
  return (
    <>
      <PageHead page="visit" />
      <div className="wrap grid gap-10 lg:grid-cols-[1fr_1.4fr]">
        <section aria-labelledby="hours">
          <h2 id="hours">{t('visit.hours')}</h2>
          <table className="table mt-3">
            <tbody>
              {[1, 2, 3, 4, 5, 6, 0].map((d) => {
                const open = (tt.days as readonly number[]).includes(d);
                return (
                  <tr key={d} className={d === today ? 'bg-sunken' : ''}>
                    <th scope="row" className="ps-2! text-base! text-text!">
                      {t(`day.${d}`)}
                      {d === today && <span className="tag ms-2 text-clay">{t('visit.today')}</span>}
                    </th>
                    <td className="call text-base!">
                      {open ? `${clock(tt.open)} - ${clock(tt.close)}` : t('visit.closed')}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          <p className="mt-4">{t('visit.break', { from: clock(tt.breakStart), to: clock(tt.breakEnd) })}</p>
        </section>
        <PulsePanel />
      </div>
      <section id="shelf" aria-labelledby="shelf-h" className="wrap scroll-mt-24 py-16">
        <InkReveal id="shelf-h">{t('shelf.title')}</InkReveal>
        <p className="prose-w mt-3 text-lg text-muted">{t('shelf.text')}</p>
        <form
          className="my-6 grid gap-4 md:grid-cols-[1fr_auto] md:items-end"
          onSubmit={(e) => {
            e.preventDefault();
            setParams({ call, campus }, { replace: true });
          }}
        >
          <label>
            <span className="label">{t('shelf.input')}</span>
            <span className="flex gap-2">
              <input
                className="field call text-base!"
                value={call}
                onChange={(e) => setCall(e.target.value)}
                placeholder="745.3 NAQ 2019"
              />
              <button className="btn shrink-0">{t('shelf.go')}</button>
            </span>
          </label>
          <div className="flex gap-2">
            {(['katchery', 'mattital'] as const).map((c) => (
              <button
                key={c}
                type="button"
                className="chip min-h-[2.875rem]!"
                aria-pressed={campus === c}
                onClick={() => setCampus(c)}
              >
                {t(`campus.${c}`)}
              </button>
            ))}
          </div>
        </form>
        <ShelfMap callNumber={params.get('call') ?? undefined} campus={campus} />
      </section>
      <section aria-labelledby="camp-h" className="on-ink">
        <div className="wrap py-16">
          <InkReveal id="camp-h">{t('visit.campuses')}</InkReveal>
          <div className="mt-8 grid gap-10 md:grid-cols-2">
            {(['katchery', 'mattital'] as const).map((c) => (
              <div key={c} className="border-t pt-5">
                <h3 className="text-3xl!">{t(`campus.${c}`)}</h3>
                <p className="mt-2 text-muted">{t(`visit.${c}`)}</p>
                <a
                  className="link mt-3 inline-block"
                  target="_blank"
                  rel="noreferrer"
                  href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`The Women University Multan ${c} campus`)}`}
                >
                  {t('visit.map')}
                </a>
              </div>
            ))}
          </div>
        </div>
      </section>
      <section aria-labelledby="tour-h" className="wrap pt-16">
        <InkReveal id="tour-h" className="mb-6">
          {t('tour.title')}
        </InkReveal>
        <Tour />
      </section>
      <section id="rules" aria-labelledby="rules-h" className="wrap scroll-mt-24 pt-16">
        <InkReveal id="rules-h">{t('visit.rules')}</InkReveal>
        <ul className="mt-6 grid gap-x-12 md:grid-cols-2">
          {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
            <li key={n} className="border-t py-4">
              {t(`visit.r${n}`)}
            </li>
          ))}
        </ul>
        <p className="text-sm text-muted">{t('visit.rulesNote')}</p>
      </section>
    </>
  );
}
