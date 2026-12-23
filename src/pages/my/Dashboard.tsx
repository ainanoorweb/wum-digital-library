import { Flame } from 'lucide-react';
import { Link } from 'react-router-dom';
import { MyShell, useUser } from '@/components/layout/MyShell';
import { Empty, Loading, Status, T } from '@/components/ui';
import { BookCard, Cover } from '@/components/ui/BookCard';
import { toast } from '@/components/ui/toast';
import { library } from '@/config/library';
import { useService } from '@/hooks/useService';
import { useLang, useT } from '@/i18n';
import { formatDate, libraryClock } from '@/lib/time';
import { getBookings } from '@/services/bookings';
import { getStreak, logReading } from '@/services/community';
import {
  cancelHold,
  getHolds,
  getLoans,
  getRecommendations,
  getSaved,
  renew,
  type LoanView,
} from '@/services/loans';

/** Days left as a ring that empties towards the due date. */
function DueRing({ loan }: { loan: LoanView }) {
  const { t } = useT();
  const late = loan.daysLeft < 0;
  const share = Math.max(0, Math.min(1, loan.daysLeft / library.loanDays));
  const color = late ? 'var(--clay)' : loan.daysLeft <= 3 ? 'var(--saffron)' : 'var(--turquoise)';
  return (
    <div
      className="relative grid size-24 shrink-0 place-items-center"
      role="img"
      aria-label={
        late ? t('my.lateBy', { count: -loan.daysLeft }) : t('my.daysLeft', { count: loan.daysLeft })
      }
    >
      <svg viewBox="0 0 100 100" className="absolute inset-0 -rotate-90" aria-hidden>
        <circle cx="50" cy="50" r="43" fill="none" stroke="var(--line)" strokeWidth="9" />
        <circle
          cx="50"
          cy="50"
          r="43"
          fill="none"
          stroke={color}
          strokeWidth="9"
          pathLength="1"
          strokeDasharray={late ? '1 0' : `${share} 1`}
          style={{ transition: 'stroke-dasharray 1s var(--ease)' }}
        />
      </svg>
      <span aria-hidden className="text-center leading-none">
        <span className="font-mono text-2xl font-semibold">{Math.abs(loan.daysLeft)}</span>
        <span className="mt-1 block text-xs">{t(late ? 'my.ringLate' : 'my.ringLeft')}</span>
      </span>
    </div>
  );
}
export default function Dashboard() {
  const user = useUser();
  const { t } = useT();
  const lang = useLang();
  const { data: loans } = useService(() => getLoans(user.id), [user.id]);
  const { data: holds } = useService(() => getHolds(user.id), [user.id]);
  const { data: saved } = useService(() => getSaved(user.id), [user.id]);
  const { data: streak } = useService(() => getStreak(user.id), [user.id]);
  const { data: picks } = useService(() => getRecommendations(user.id, 3), [user.id]);
  const { data: bookings } = useService(
    async () => (await getBookings()).filter((b) => b.userId === user.id),
    [user.id],
  );
  const fines = loans?.current.reduce((n, l) => n + l.fine, 0) ?? 0;
  const hour = libraryClock(new Date()).minutes / 60;
  const part = hour < 12 ? 'morning' : hour < 17 ? 'afternoon' : 'evening';
  return (
    <MyShell page="my" title={t(`my.${part}`, { name: user.name })}>
      <div className="grid gap-10 lg:grid-cols-[1.7fr_1fr]">
        <div className="min-w-0">
          <section aria-labelledby="loans">
            <h2 id="loans" className="text-3xl!">
              {t('my.loans')}
            </h2>
            {!loans && <Loading className="mt-4 h-64" />}
            {loans && !loans.current.length && (
              <div className="mt-4">
                <Empty title={t('my.noLoans')}>
                  <Link to="/search" className="btn mt-2">
                    {t('nav.search')}
                  </Link>
                </Empty>
              </div>
            )}
            <ul className="mt-4 grid gap-4">
              {loans?.current.map((l) => (
                <li key={l.id} className="card flex flex-wrap items-center gap-x-6 gap-y-4 p-4">
                  <DueRing loan={l} />
                  <div className="min-w-48 grow basis-0">
                    <h3>
                      <Link to={`/book/${l.bookId}`} className="hover:underline">
                        <T>{l.book.title}</T>
                      </Link>
                    </h3>
                    <p className="text-sm text-muted">{t('my.due', { date: formatDate(l.dueAt, lang) })}</p>
                    {l.fine > 0 && (
                      <p className="mt-1 font-semibold text-clay">{t('my.fine', { amount: l.fine })}</p>
                    )}
                  </div>
                  <div className="flex gap-2">
                    {l.book.textId && (
                      <Link to={`/my/reader/${l.bookId}`} className="btn btn-ghost btn-sm">
                        {t('book.read')}
                      </Link>
                    )}
                    <button
                      type="button"
                      className="btn btn-sm"
                      disabled={!l.canRenew}
                      onClick={() => void renew(l.id).then(() => toast(t('my.renewed')))}
                    >
                      {l.canRenew ? t('my.renew') : t('my.noRenew')}
                      <span className="sr-only">: {l.book.title}</span>
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          </section>
          <section aria-labelledby="holds" className="mt-12">
            <h2 id="holds" className="text-3xl!">
              {t('my.holds')}
            </h2>
            {holds && !holds.length && <p className="mt-2 text-muted">{t('my.noHolds')}</p>}
            <ul className="mt-3 divide-y border-y empty:hidden">
              {holds?.map((h) => (
                <li key={h.id} className="flex flex-wrap items-center gap-x-5 gap-y-2 py-4">
                  <div className="min-w-48 grow basis-0">
                    <Link to={`/book/${h.bookId}`} className="font-display text-xl hover:underline">
                      <T>{h.book.title}</T>
                    </Link>
                    <p className="text-sm text-muted">{t(`campus.${h.campus}`)}</p>
                  </div>
                  <Status tone={h.status === 'ready' ? 'ok' : 'gold'}>{t(`my.hold.${h.status}`)}</Status>
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm"
                    onClick={() => void cancelHold(h.id)}
                  >
                    {t('common.cancel')}
                    <span className="sr-only">: {h.book.title}</span>
                  </button>
                </li>
              ))}
            </ul>
          </section>
          <section aria-labelledby="picks" className="mt-12">
            <h2 id="picks" className="text-3xl!">
              {t('my.picks')}
            </h2>
            <p className="text-muted">{t('my.picksText')}</p>
            <ul className="mt-4 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {picks?.map((b) => (
                <li key={b.id}>
                  <BookCard book={b} />
                </li>
              ))}
            </ul>
          </section>
          <section aria-labelledby="hist" className="mt-12">
            <h2 id="hist" className="text-3xl!">
              {t('my.history')}
            </h2>
            {loans && !loans.history.length && <p className="mt-2 text-muted">{t('my.noHistory')}</p>}
            {!!loans?.history.length && (
              <table className="table mt-3">
                <thead>
                  <tr>
                    <th scope="col">{t('my.title')}</th>
                    <th scope="col">{t('my.returned')}</th>
                  </tr>
                </thead>
                <tbody>
                  {loans.history.map((l) => (
                    <tr key={l.id}>
                      <td>
                        <Link to={`/book/${l.bookId}`} className="link">
                          <T>{l.book.title}</T>
                        </Link>
                      </td>
                      <td>{formatDate(l.returnedAt!, lang)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </section>
        </div>
        <aside className="grid content-start gap-8">
          <section aria-labelledby="streak" className="on-ink rounded-md p-6">
            <h2 id="streak" className="text-2xl!">
              {t('my.streak')}
            </h2>
            <p className="mt-3 flex items-center gap-3">
              <Flame
                aria-hidden
                className="size-14 origin-bottom animate-[flame_1.8s_ease-in-out_infinite] fill-saffron stroke-terracotta"
              />
              <span className="font-display text-4xl">
                {t('my.streakDays', { count: streak?.length ?? 0 })}
              </span>
            </p>
            <ul className="mt-5 grid grid-cols-7 gap-1.5 text-center text-sm" aria-label={t('my.week')}>
              {streak?.week.map((d) => (
                <li key={d.date}>
                  <span
                    aria-hidden
                    className={`mx-auto grid aspect-square rotate-45 scale-75 border ${d.read ? 'border-saffron bg-saffron' : 'border-(--line-strong)'}`}
                  />
                  <span className="sr-only">
                    {formatDate(d.date, lang, { weekday: 'long' })}: {t(d.read ? 'my.read' : 'my.notRead')}
                  </span>
                  <span aria-hidden>
                    {formatDate(d.date, lang, { weekday: lang === 'ur' ? 'short' : 'narrow' })}
                  </span>
                </li>
              ))}
            </ul>
            <button
              type="button"
              className="btn btn-saffron mt-5 w-full"
              disabled={streak?.readToday}
              onClick={() => void logReading(user.id)}
            >
              {t(streak?.readToday ? 'my.logged' : 'my.log')}
            </button>
          </section>
          <section aria-labelledby="fines" className="card p-6">
            <h2 id="fines" className="text-2xl!">
              {t('my.fines')}
            </h2>
            <p className={`mt-2 font-mono text-4xl ${fines ? 'text-clay' : 'text-ok'}`}>Rs {fines}</p>
            <p className="mt-1 text-sm text-muted">{t('my.finesText', { rate: library.finePerDay })}</p>
          </section>
          <section aria-labelledby="next" className="card p-6">
            <h2 id="next" className="text-2xl!">
              {t('nav.bookings')}
            </h2>
            <ul className="mt-2 divide-y">
              {bookings?.slice(0, 3).map((b) => (
                <li key={b.id} className="py-3">
                  <p className="font-semibold">{t(`room.${b.roomId}`)}</p>
                  <p className="text-sm">
                    {formatDate(`${b.date}T12:00:00+05:00`, lang, {
                      weekday: 'short',
                      day: 'numeric',
                      month: 'short',
                    })}
                    , <span className="call">{b.slot}</span>
                  </p>
                  <p className="mt-1">
                    <Status tone={b.status === 'approved' ? 'ok' : b.status === 'declined' ? 'clay' : 'gold'}>
                      {t(`booking.${b.status}`)}
                    </Status>
                  </p>
                </li>
              ))}
            </ul>
            <Link to="/my/bookings" className="link mt-2 inline-block">
              {t('my.book')}
            </Link>
          </section>
          <section aria-labelledby="saved">
            <h2 id="saved" className="text-2xl!">
              {t('my.saved')}
            </h2>
            {saved && !saved.length && <p className="mt-2 text-muted">{t('my.noSaved')}</p>}
            <ul className="mt-4 grid grid-cols-3 gap-4">
              {saved?.map((b) => (
                <li key={b.id}>
                  <Link to={`/book/${b.id}`} aria-label={`${b.title} ${b.author}`}>
                    <Cover book={b} />
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        </aside>
      </div>
    </MyShell>
  );
}
