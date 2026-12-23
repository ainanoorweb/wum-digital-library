import { useState } from 'react';
import { MyShell, useUser } from '@/components/layout/MyShell';
import { Empty, Field, Modal, SampleNote, Status } from '@/components/ui';
import { toast } from '@/components/ui/toast';
import { rooms, slots } from '@/config/library';
import { useService } from '@/hooks/useService';
import { useLang, useT } from '@/i18n';
import { addDays, formatDate, isoDay, libraryClock } from '@/lib/time';
import {
  book,
  cancelBooking,
  decide,
  getBookings,
  mayBookCabin,
  type BookingView,
} from '@/services/bookings';

const noon = (d: string) => `${d}T12:00:00+05:00`;
/** The next ten working days on the library's calendar. */
const workdays = () =>
  Array.from({ length: 16 }, (_, i) => addDays(new Date(), i))
    .filter((d) => ![0, 6].includes(libraryClock(d).day))
    .slice(0, 10)
    .map(isoDay);

export function BookingStatusTag({ b }: { b: BookingView }) {
  const { t } = useT();
  return (
    <Status tone={b.status === 'approved' ? 'ok' : b.status === 'declined' ? 'clay' : 'gold'}>
      {t(`booking.${b.status}`)}
    </Status>
  );
}
export default function Bookings() {
  const { t } = useT();
  const lang = useLang();
  const user = useUser();
  const { data } = useService(getBookings);
  const [roomId, setRoom] = useState<string>(rooms[0].id);
  const [pick, setPick] = useState<{ date: string; slot: string } | null>(null);
  const [purpose, setPurpose] = useState('');
  const days = workdays();
  const room = rooms.find((r) => r.id === roomId)!;
  const blocked = room.kind === 'cabin' && !mayBookCabin(user);
  const mine = data?.filter((b) => b.userId === user.id) ?? [];
  const queue = user.isHead ? (data?.filter((b) => b.status === 'pending-head') ?? []) : [];
  const now = libraryClock(new Date());
  const past = (d: string, s: string) =>
    d === now.date && Number(s.slice(0, 2)) * 60 + Number(s.slice(3)) <= now.minutes;
  const day = (d: string, long = false) =>
    formatDate(noon(d), lang, { weekday: long ? 'long' : 'short', day: 'numeric', month: 'short' });
  return (
    <MyShell page="bookings">
      {queue.length > 0 && (
        <section aria-labelledby="queue" className="card mb-12 border-s-4 border-s-saffron p-6">
          <h2 id="queue" className="text-3xl!">
            {t('booking.queue')}
          </h2>
          <ul className="mt-3 divide-y">
            {queue.map((b) => (
              <li key={b.id} className="flex flex-wrap items-center gap-x-5 gap-y-3 py-4">
                <div className="min-w-56 grow basis-0">
                  <p className="font-semibold">
                    {b.userName}, {b.program}
                  </p>
                  <p>
                    {t(`room.${b.roomId}`)}, {day(b.date)}, <span className="call">{b.slot}</span>
                  </p>
                  <p className="text-sm text-muted">{b.purpose}</p>
                </div>
                <button
                  type="button"
                  className="btn btn-sm"
                  onClick={() => void decide(b.id, true).then(() => toast(t('booking.sentOn')))}
                >
                  {t('common.approve')}
                </button>
                <button
                  type="button"
                  className="btn btn-ghost btn-sm"
                  onClick={() => void decide(b.id, false)}
                >
                  {t('common.decline')}
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}
      <section aria-labelledby="cal">
        <h2 id="cal" className="text-3xl!">
          {t('booking.choose')}
        </h2>
        <div role="group" aria-label={t('booking.room')} className="mt-4 flex flex-wrap gap-2">
          {rooms.map((r) => (
            <button
              key={r.id}
              type="button"
              className="chip"
              aria-pressed={r.id === roomId}
              onClick={() => setRoom(r.id)}
            >
              {t(`room.${r.id}`)}
            </button>
          ))}
        </div>
        <p className="mt-4">
          <strong>{t(`campus.${room.campus}`)}</strong>, {t('booking.seats', { count: room.seats })}.{' '}
          {t(room.kind === 'cabin' ? 'booking.cabinRule' : 'booking.groupRule')}
        </p>
        {blocked && (
          <p role="alert" className="mt-2 font-semibold text-clay">
            {t('booking.notEligible')}
          </p>
        )}
        <div className="scroll-x mt-5">
          <table className="w-full min-w-[56rem] table-fixed border-separate border-spacing-1.5">
            <thead>
              <tr>
                <th scope="col" className="w-20">
                  <span className="sr-only">{t('booking.time')}</span>
                </th>
                {days.map((d) => (
                  <th key={d} scope="col" className="pb-2 text-sm font-semibold">
                    {day(d)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {slots.map((s) => (
                <tr key={s}>
                  <th scope="row" className="call text-start">
                    {s}
                  </th>
                  {days.map((d) => {
                    const b = data?.find(
                      (x) => x.roomId === roomId && x.date === d && x.slot === s && x.status !== 'declined',
                    );
                    const own = b?.userId === user.id;
                    const off = !!b || blocked || past(d, s);
                    return (
                      <td key={d} className="p-0">
                        <button
                          type="button"
                          disabled={off}
                          onClick={() => setPick({ date: d, slot: s })}
                          aria-label={`${day(d, true)}, ${s}, ${t(own ? 'booking.yours' : off ? 'booking.taken' : 'booking.free')}`}
                          className={`h-12 w-full rounded-sm border text-sm font-semibold ${own ? 'border-saffron bg-saffron text-ink' : off ? 'border-transparent bg-sunken text-muted' : 'border-link text-link hover:bg-cobalt hover:text-white'}`}
                        >
                          {t(own ? 'booking.yours' : off ? 'booking.taken' : 'booking.free')}
                        </button>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
      <section aria-labelledby="mine" className="mt-12">
        <h2 id="mine" className="text-3xl!">
          {t('booking.mine')}
        </h2>
        {!mine.length && (
          <div className="mt-4">
            <Empty title={t('booking.none')} />
          </div>
        )}
        <ul className="mt-3 divide-y border-y empty:hidden">
          {mine.map((b) => {
            const cabin = b.roomId.startsWith('cabin') && user.role === 'student';
            const at = { 'pending-head': 1, 'pending-librarian': 2, approved: 3, declined: 0 }[b.status];
            return (
              <li key={b.id} className="grid gap-4 py-5 md:grid-cols-[1fr_1.4fr_auto] md:items-center">
                <div>
                  <p className="font-display text-xl">{t(`room.${b.roomId}`)}</p>
                  <p>
                    {day(b.date, true)}, <span className="call">{b.slot}</span>
                  </p>
                </div>
                {cabin && at > 0 ? (
                  <ol className="flex text-sm">
                    {['requested', 'head', 'librarian'].map((k, i) => (
                      <li
                        key={k}
                        className={`grow border-t-4 pt-2 ${i < at ? 'border-turquoise' : 'border-line text-muted'}`}
                      >
                        {t(`booking.step.${k}`)}
                        <span className="sr-only">
                          : {t(i < at ? 'booking.stepDone' : 'booking.stepWaiting')}
                        </span>
                      </li>
                    ))}
                  </ol>
                ) : (
                  <p>
                    <BookingStatusTag b={b} />
                  </p>
                )}
                <button
                  type="button"
                  className="btn btn-ghost btn-sm justify-self-start"
                  onClick={() => void cancelBooking(b.id)}
                >
                  {t('common.cancel')}
                  <span className="sr-only">: {t(`room.${b.roomId}`)}</span>
                </button>
              </li>
            );
          })}
        </ul>
        <SampleNote className="mt-6">{t('booking.sample')}</SampleNote>
      </section>
      <Modal
        open={!!pick}
        onClose={() => setPick(null)}
        title={t(`room.${roomId}`)}
        className="w-[min(94vw,30rem)]"
      >
        {pick && (
          <form
            className="grid gap-5"
            onSubmit={(e) => {
              e.preventDefault();
              void book(user, roomId, pick.date, pick.slot, purpose).then((err) => {
                setPick(null);
                setPurpose('');
                toast(
                  t(
                    err
                      ? `booking.error.${err}`
                      : room.kind === 'cabin' && user.role === 'student'
                        ? 'booking.requested'
                        : 'booking.confirmed',
                  ),
                );
              });
            }}
          >
            <p className="text-lg">
              {day(pick.date, true)}, <span className="call">{pick.slot}</span>
            </p>
            <Field label={t('booking.purpose')}>
              {(p) => (
                <input
                  {...p}
                  required
                  maxLength={120}
                  dir="auto"
                  className="field"
                  value={purpose}
                  onChange={(e) => setPurpose(e.target.value)}
                />
              )}
            </Field>
            <button className="btn justify-self-start">{t('booking.submit')}</button>
          </form>
        )}
      </Modal>
    </MyShell>
  );
}
