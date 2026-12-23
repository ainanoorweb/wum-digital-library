import { useState, type FormEvent, type ReactNode } from 'react';
import { useSearchParams } from 'react-router-dom';
import { MyShell } from '@/components/layout/MyShell';
import { Empty, Field, Modal, SampleNote, Status, T, TabPanel, Tabs } from '@/components/ui';
import { useSubjects } from '@/components/ui/BookCard';
import { toast } from '@/components/ui/toast';
import type { Book, Campus } from '@/data/types';
import { Bars, Columns } from '@/features/Charts';
import { useService } from '@/hooks/useService';
import { useL, useLang, useT } from '@/i18n';
import { normalise } from '@/lib/text';
import { addDays, formatDate } from '@/lib/time';
import { getAnalytics } from '@/services/analytics';
import { decide, getBookings } from '@/services/bookings';
import {
  addBook,
  addEvent,
  addWish,
  getAnnouncement,
  getBooks,
  getEvents,
  getWishlist,
  removeBook,
  removeEvent,
  removeWish,
  saveBook,
  setAnnouncement,
} from '@/services/catalogue';
import { advanceRequest, getRequests, getUsers, toggleUser } from '@/services/community';
import { getLoans, lend, returnBook } from '@/services/loans';
import { ThesisQueue } from './my/Thesis';

const tabs = ['overview', 'approvals', 'circulation', 'catalogue', 'users', 'content'] as const;
type Tab = (typeof tabs)[number];
const fields = (e: FormEvent<HTMLFormElement>) => {
  e.preventDefault();
  return Object.fromEntries([...new FormData(e.currentTarget)].map(([k, v]) => [k, String(v).trim()]));
};
function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="mb-14">
      <h2 className="mb-4 text-3xl!">{title}</h2>
      {children}
    </section>
  );
}
function Input({
  name,
  label,
  type = 'text',
  ...rest
}: { name: string; label: string } & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <Field label={label}>
      {(p) => <input {...p} name={name} type={type} required dir="auto" className="field" {...rest} />}
    </Field>
  );
}

function Overview() {
  const { t } = useT();
  const l = useL();
  const lang = useLang();
  const { data: a } = useService(getAnalytics);
  const { data: loans } = useService(() => getLoans());
  const { data: books } = useService(getBooks);
  const n = new Intl.NumberFormat('en');
  if (!a) return null;
  const month = (i: number, style: 'short' | 'long' | 'narrow') =>
    new Intl.DateTimeFormat(lang === 'ur' ? 'ur-PK' : 'en', { month: style, timeZone: 'UTC' }).format(
      Date.UTC(2026, i, 5),
    );
  const tiles = [
    ['titles', books?.length],
    ['onLoan', loans?.current.length],
    ['overdue', loans?.current.filter((x) => x.daysLeft < 0).length],
    ['fines', `Rs ${loans?.current.reduce((s, x) => s + x.fine, 0) ?? 0}`],
  ] as const;
  return (
    <>
      <dl className="mb-8 grid grid-cols-2 border-y lg:grid-cols-4">
        {tiles.map(([k, v]) => (
          <div
            key={k}
            className="flex flex-col-reverse justify-end p-5 not-last:border-e max-lg:even:border-e-0"
          >
            <dt className="text-sm text-muted">{t(`admin.${k}`)}</dt>
            <dd className="text-4xl font-semibold">{v}</dd>
          </div>
        ))}
      </dl>
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="min-w-0 lg:col-span-2">
          <Columns
            title={t('admin.loansMonth')}
            note={t('admin.lastYear')}
            columns={[t('admin.month'), t('admin.loans')]}
            max={400}
            ticks={[0, 100, 200, 300, 400]}
            format={(x) => n.format(x)}
            data={a.loansPerMonth.map((value, i) => ({
              label: month(i, lang === 'ur' ? 'short' : 'narrow') + '\u200b'.repeat(i),
              full: month(i, 'long'),
              value,
            }))}
          />
        </div>
        <Bars
          title={t('admin.topSubjects')}
          note={t('admin.loansNote')}
          columns={[t('admin.subject'), t('admin.loans')]}
          format={(x) => n.format(x)}
          data={a.topSubjects.map((s) => ({ label: l(s.subject.name), value: s.loans }))}
        />
        <Columns
          title={t('admin.hours')}
          note={t('admin.hoursNote')}
          columns={[t('admin.hour'), t('admin.seats')]}
          max={1}
          ticks={[0, 0.25, 0.5, 0.75, 1]}
          format={(x) => `${Math.round(x * 100)}%`}
          data={a.hours.map((h) => ({ label: String(h.hour), full: `${h.hour}:00`, value: h.share }))}
        />
      </div>
      <SampleNote className="mt-6">{t('admin.sample')}</SampleNote>
    </>
  );
}
function Approvals() {
  const { t } = useT();
  const lang = useLang();
  const { data: bookings } = useService(getBookings);
  const { data: requests } = useService(() => getRequests());
  const queue = bookings?.filter((b) => b.status.startsWith('pending')) ?? [];
  const open = requests?.filter((r) => r.status !== 'done') ?? [];
  return (
    <>
      <Section title={t('admin.cabins')}>
        {!queue.length && <Empty title={t('admin.allClear')} />}
        <ul className="divide-y border-y empty:hidden">
          {queue.map((b) => (
            <li key={b.id} className="flex flex-wrap items-center gap-x-5 gap-y-3 py-4">
              <div className="min-w-56 grow basis-0">
                <p className="font-semibold">
                  {b.userName}, {b.program}
                </p>
                <p>
                  {t(`room.${b.roomId}`)}, {formatDate(`${b.date}T12:00:00+05:00`, lang)},{' '}
                  <span className="call">{b.slot}</span>
                </p>
              </div>
              {b.status === 'pending-head' ? (
                <Status tone="gold">{t('booking.pending-head')}</Status>
              ) : (
                <>
                  <button
                    type="button"
                    className="btn btn-sm"
                    onClick={() => void decide(b.id, true).then(() => toast(t('booking.confirmed')))}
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
                </>
              )}
            </li>
          ))}
        </ul>
      </Section>
      <Section title={t('admin.theses')}>
        <ThesisQueue />
      </Section>
      <Section title={t('nav.requests')}>
        {!open.length && <Empty title={t('admin.allClear')} />}
        <ul className="divide-y border-y empty:hidden">
          {open.map((r) => (
            <li key={r.id} className="flex flex-wrap items-center gap-x-5 gap-y-3 py-4">
              <div className="min-w-56 grow basis-0">
                <p className="font-semibold">
                  <T>{r.title}</T>
                </p>
                <p className="text-sm text-muted">
                  {t(`request.${r.kind}`)}, {formatDate(r.createdAt, lang)}
                </p>
                {r.details && (
                  <p className="text-sm">
                    <T>{r.details}</T>
                  </p>
                )}
              </div>
              <Status tone="gold">{t(`requests.${r.status}`)}</Status>
              <button type="button" className="btn btn-sm" onClick={() => void advanceRequest(r.id)}>
                {t(r.status === 'received' ? 'admin.startRequest' : 'admin.finishRequest')}
                <span className="sr-only">: {r.title}</span>
              </button>
            </li>
          ))}
        </ul>
      </Section>
    </>
  );
}
function Circulation() {
  const { t } = useT();
  const lang = useLang();
  const { data: loans } = useService(() => getLoans());
  const { data: users } = useService(getUsers);
  const { data: books } = useService(getBooks);
  const name = (id: string) => users?.find((u) => u.id === id)?.name ?? '';
  const submit = (e: FormEvent<HTMLFormElement>) => {
    const f = fields(e);
    const form = e.currentTarget;
    // Accept a scanned call number as well as the title picked from the list.
    const id =
      books?.find((b) => [b.callNumber, b.title, b.id].some((x) => x.toLowerCase() === f.book.toLowerCase()))
        ?.id ?? '';
    void lend(f.user, id).then((err) => {
      toast(t(err ? `admin.error.${err}` : 'admin.lent'));
      if (!err) form.reset();
    });
  };
  return (
    <>
      <Section title={t('admin.lend')}>
        <form onSubmit={submit} className="grid items-end gap-4 md:grid-cols-[1fr_2fr_auto]">
          <Input name="user" label={t('admin.username')} list="users" autoCapitalize="none" />
          <Input name="book" label={t('admin.bookOrCall')} list="books" />
          <button className="btn">{t('admin.lendIt')}</button>
          <datalist id="users">
            {users?.map((u) => (
              <option key={u.id} value={u.username} />
            ))}
          </datalist>
          <datalist id="books">
            {books
              ?.filter((b) => b.format === 'print')
              .map((b) => (
                <option key={b.id} value={b.title} />
              ))}
          </datalist>
        </form>
      </Section>
      <Section title={t('admin.onLoan')}>
        <div className="scroll-x">
          <table className="table min-w-[42rem]">
            <thead>
              <tr>
                <th scope="col">{t('my.title')}</th>
                <th scope="col">{t('admin.reader')}</th>
                <th scope="col">{t('admin.dueCol')}</th>
                <th scope="col">{t('my.fines')}</th>
                <th scope="col">
                  <span className="sr-only">{t('admin.actions')}</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {loans?.current.map((x) => (
                <tr key={x.id}>
                  <td>
                    <T>{x.book.title}</T>
                  </td>
                  <td>{name(x.userId)}</td>
                  <td>
                    {formatDate(x.dueAt, lang)}
                    {x.daysLeft < 0 && (
                      <>
                        {' '}
                        <Status tone="clay">{t('my.lateBy', { count: -x.daysLeft })}</Status>
                      </>
                    )}
                  </td>
                  <td>Rs {x.fine}</td>
                  <td>
                    <button
                      type="button"
                      className="btn btn-ghost btn-sm"
                      onClick={() => void returnBook(x.id).then(() => toast(t('admin.returned')))}
                    >
                      {t('admin.return')}
                      <span className="sr-only">: {x.book.title}</span>
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Section>
    </>
  );
}
function Catalogue() {
  const { t } = useT();
  const l = useL();
  const { data: books } = useService(getBooks);
  const { list: subjects, name } = useSubjects();
  const [q, setQ] = useState('');
  const [shown, setShown] = useState(15);
  const [edit, setEdit] = useState<Book | 'new' | null>(null);
  const n = normalise(q);
  const rows =
    books?.filter(
      (b) => !n || normalise(`${b.title} ${b.titleLatin ?? ''} ${b.author} ${b.callNumber}`).includes(n),
    ) ?? [];
  const old = edit === 'new' ? null : edit;
  const submit = (e: FormEvent<HTMLFormElement>) => {
    const f = fields(e);
    const base = {
      title: f.title,
      author: f.author,
      subject: f.subject,
      year: Number(f.year),
      callNumber: f.callNumber,
      language: f.language as Book['language'],
    };
    const copies = (c: Campus) => {
      const total = Number(f[c]);
      const out = old ? old.copies[c].total - old.copies[c].available : 0;
      return { total, available: Math.max(0, total - out) };
    };
    const done = old
      ? saveBook({ ...old, ...base, copies: { katchery: copies('katchery'), mattital: copies('mattital') } })
      : addBook(base).then((b) =>
          saveBook({ ...b, copies: { katchery: copies('katchery'), mattital: copies('mattital') } }),
        );
    void done.then(() => {
      setEdit(null);
      toast(t('admin.saved'));
    });
  };
  return (
    <Section title={t('admin.catalogue')}>
      <div className="flex flex-wrap items-end gap-4">
        <div className="grow">
          <Field label={t('admin.find')}>
            {(p) => (
              <input
                {...p}
                type="search"
                dir="auto"
                className="field"
                value={q}
                onChange={(e) => {
                  setQ(e.target.value);
                  setShown(15);
                }}
              />
            )}
          </Field>
        </div>
        <button type="button" className="btn" onClick={() => setEdit('new')}>
          {t('admin.addBook')}
        </button>
      </div>
      <p role="status" className="mt-5 font-semibold">
        {t('search.count', { count: rows.length })}
      </p>
      <div className="scroll-x">
        <table className="table min-w-[50rem]">
          <thead>
            <tr>
              <th scope="col">{t('my.title')}</th>
              <th scope="col">{t('admin.author')}</th>
              <th scope="col">{t('admin.subject')}</th>
              <th scope="col">{t('admin.call')}</th>
              <th scope="col">{t('admin.copies')}</th>
              <th scope="col">
                <span className="sr-only">{t('admin.actions')}</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {rows.slice(0, shown).map((b) => (
              <tr key={b.id}>
                <td>
                  <T>{b.title}</T>
                </td>
                <td>
                  <T>{b.author}</T>
                </td>
                <td>{name(b.subject)}</td>
                <td className="call">{b.callNumber}</td>
                <td className="whitespace-nowrap">
                  {b.copies.katchery.available + b.copies.mattital.available} /{' '}
                  {b.copies.katchery.total + b.copies.mattital.total}
                </td>
                <td className="whitespace-nowrap">
                  <button type="button" className="link me-4" onClick={() => setEdit(b)}>
                    {t('admin.edit')}
                    <span className="sr-only">: {b.title}</span>
                  </button>
                  <button
                    type="button"
                    className="link"
                    onClick={() => void removeBook(b.id).then(() => toast(t('admin.removed')))}
                  >
                    {t('common.remove')}
                    <span className="sr-only">: {b.title}</span>
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {rows.length > shown && (
        <button type="button" className="btn btn-ghost mt-4" onClick={() => setShown(shown + 30)}>
          {t('common.more')}
        </button>
      )}
      <Modal open={!!edit} onClose={() => setEdit(null)} title={t(old ? 'admin.editBook' : 'admin.addBook')}>
        {edit && (
          <form onSubmit={submit} className="grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <Input name="title" label={t('my.title')} defaultValue={old?.title} />
            </div>
            <Input name="author" label={t('admin.author')} defaultValue={old?.author} />
            <Input name="callNumber" label={t('admin.call')} defaultValue={old?.callNumber} />
            <Field label={t('admin.subject')}>
              {(p) => (
                <select {...p} name="subject" className="field" defaultValue={old?.subject}>
                  {subjects.map((s) => (
                    <option key={s.id} value={s.id}>
                      {l(s.name)}
                    </option>
                  ))}
                </select>
              )}
            </Field>
            <Field label={t('admin.language')}>
              {(p) => (
                <select {...p} name="language" className="field" defaultValue={old?.language}>
                  {['en', 'ur', 'skr'].map((k) => (
                    <option key={k} value={k}>
                      {t(`language.${k}`)}
                    </option>
                  ))}
                </select>
              )}
            </Field>
            <Input
              name="year"
              type="number"
              min={1500}
              max={2100}
              label={t('papers.year')}
              defaultValue={old?.year ?? new Date().getFullYear()}
            />
            <span className="grid grid-cols-2 gap-4">
              {(['katchery', 'mattital'] as const).map((c) => (
                <Input
                  key={c}
                  name={c}
                  type="number"
                  min={0}
                  max={99}
                  label={t(`campus.${c}`)}
                  defaultValue={old?.copies[c].total ?? 1}
                />
              ))}
            </span>
            <button className="btn justify-self-start">{t('common.save')}</button>
          </form>
        )}
      </Modal>
    </Section>
  );
}
function Users() {
  const { t } = useT();
  const { name } = useSubjects();
  const { data } = useService(getUsers);
  return (
    <Section title={t('admin.users')}>
      <div className="scroll-x">
        <table className="table min-w-[46rem]">
          <thead>
            <tr>
              {['reader', 'username', 'role', 'department', 'status'].map((k) => (
                <th key={k} scope="col">
                  {t(`admin.${k}`)}
                </th>
              ))}
              <th scope="col">
                <span className="sr-only">{t('admin.actions')}</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {data?.map((u) => (
              <tr key={u.id}>
                <td className="font-semibold">{u.name}</td>
                <td className="call">{u.username}</td>
                <td>
                  {t(`role.${u.role}`)}, {u.program}
                </td>
                <td>{name(u.department)}</td>
                <td>
                  <Status tone={u.active ? 'ok' : 'clay'}>
                    {t(u.active ? 'admin.active' : 'admin.paused')}
                  </Status>
                </td>
                <td>
                  {u.role !== 'librarian' && (
                    <button
                      type="button"
                      className="btn btn-ghost btn-sm"
                      onClick={() => void toggleUser(u.id)}
                    >
                      {t(u.active ? 'admin.pause' : 'admin.activate')}
                      <span className="sr-only">: {u.name}</span>
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Section>
  );
}
function Content() {
  const { t } = useT();
  const l = useL();
  const lang = useLang();
  const { list: subjects } = useSubjects();
  const { data: note } = useService(getAnnouncement);
  const { data: events } = useService(getEvents);
  const { data: wishes } = useService(getWishlist);
  const types = [...new Set(events?.map((e) => e.type))];
  const done = (e: FormEvent<HTMLFormElement>, act: Promise<unknown>) => {
    const form = e.currentTarget;
    void act.then(() => {
      form.reset();
      toast(t('admin.saved'));
    });
  };
  return (
    <>
      <Section title={t('admin.announcement')}>
        <p className="mb-4 text-muted">{t('admin.announcementText')}</p>
        {note && (
          <p className="card mb-5 flex flex-wrap items-center justify-between gap-3 p-4">
            <span>{l(note)}</span>
            <button type="button" className="btn btn-ghost btn-sm" onClick={() => void setAnnouncement(null)}>
              {t('admin.takeDown')}
            </button>
          </p>
        )}
        <form
          className="grid items-end gap-4 md:grid-cols-[1fr_1fr_auto]"
          onSubmit={(e) => {
            const f = fields(e);
            done(e, setAnnouncement({ en: f.en, ur: f.ur }));
          }}
        >
          <Input name="en" label={t('admin.inEnglish')} maxLength={140} />
          <Input name="ur" label={t('admin.inUrdu')} maxLength={140} />
          <button className="btn">{t('admin.publish')}</button>
        </form>
      </Section>
      <Section title={t('nav.events')}>
        <form
          className="grid items-end gap-4 sm:grid-cols-2 lg:grid-cols-4"
          onSubmit={(e) => {
            const f = fields(e);
            const inDays = Math.round((Date.parse(`${f.date}T12:00:00+05:00`) - Date.now()) / 864e5);
            done(
              e,
              addEvent({
                type: f.type,
                inDays,
                time: f.time,
                campus: f.campus as Campus,
                title: { en: f.en, ur: f.ur },
                description: { en: '', ur: '' },
                seats: Number(f.seats),
              }),
            );
          }}
        >
          <Input name="en" label={t('admin.inEnglish')} />
          <Input name="ur" label={t('admin.inUrdu')} />
          <Field label={t('admin.kind')}>
            {(p) => (
              <select {...p} name="type" className="field">
                {types.map((k) => (
                  <option key={k} value={k}>
                    {t(`events.${k}`)}
                  </option>
                ))}
              </select>
            )}
          </Field>
          <Field label={t('admin.campus')}>
            {(p) => (
              <select {...p} name="campus" className="field">
                {['katchery', 'mattital'].map((k) => (
                  <option key={k} value={k}>
                    {t(`campus.${k}`)}
                  </option>
                ))}
              </select>
            )}
          </Field>
          <Input name="date" type="date" label={t('admin.date')} />
          <Input name="time" type="time" label={t('booking.time')} />
          <Input
            name="seats"
            type="number"
            min={1}
            max={500}
            defaultValue={30}
            label={t('admin.seatCount')}
          />
          <button className="btn">{t('admin.add')}</button>
        </form>
        <ul className="mt-6 divide-y border-y">
          {events?.map((e) => (
            <li key={e.id} className="flex items-center justify-between gap-4 py-3">
              <span>
                {l(e.title)}{' '}
                <span className="text-sm text-muted">
                  {formatDate(addDays(new Date(), e.inDays).toISOString(), lang)}
                </span>
              </span>
              <button type="button" className="link" onClick={() => void removeEvent(e.id)}>
                {t('common.remove')}
                <span className="sr-only">: {l(e.title)}</span>
              </button>
            </li>
          ))}
        </ul>
      </Section>
      <Section title={t('admin.wishlist')}>
        <form
          className="grid items-end gap-4 sm:grid-cols-2 lg:grid-cols-[2fr_1.4fr_1.2fr_.8fr_auto]"
          onSubmit={(e) => {
            const f = fields(e);
            done(
              e,
              addWish({ title: f.title, author: f.author, subject: f.subject, price: Number(f.price) }),
            );
          }}
        >
          <Input name="title" label={t('my.title')} />
          <Input name="author" label={t('admin.author')} />
          <Field label={t('admin.subject')}>
            {(p) => (
              <select {...p} name="subject" className="field">
                {subjects.map((s) => (
                  <option key={s.id} value={s.id}>
                    {l(s.name)}
                  </option>
                ))}
              </select>
            )}
          </Field>
          <Input name="price" type="number" min={1} label={t('admin.price')} />
          <button className="btn">{t('admin.add')}</button>
        </form>
        <ul className="mt-6 divide-y border-y">
          {wishes?.map((w) => (
            <li key={w.id} className="flex items-center justify-between gap-4 py-3">
              <span>
                <T>{w.title}</T> <span className="text-sm text-muted">Rs {w.price.toLocaleString('en')}</span>{' '}
                {w.status === 'pledged' && <Status tone="ok">{t('admin.pledged')}</Status>}
              </span>
              <button type="button" className="link" onClick={() => void removeWish(w.id)}>
                {t('common.remove')}
                <span className="sr-only">: {w.title}</span>
              </button>
            </li>
          ))}
        </ul>
      </Section>
    </>
  );
}
const views: Record<Tab, () => ReactNode> = {
  overview: Overview,
  approvals: Approvals,
  circulation: Circulation,
  catalogue: Catalogue,
  users: Users,
  content: Content,
};

export default function Admin() {
  const { t } = useT();
  const [params, setParams] = useSearchParams();
  const tab = tabs.find((k) => k === params.get('tab')) ?? 'overview';
  const { data: waiting } = useService(
    async () => (await getBookings()).filter((b) => b.status === 'pending-librarian').length,
  );
  const View = views[tab];
  return (
    <MyShell page="admin">
      <Tabs
        label={t('nav.admin')}
        value={tab}
        onChange={(k) => setParams({ tab: k }, { replace: true })}
        tabs={tabs.map((id) => ({
          id,
          label: t(`admin.tab.${id}`),
          count: id === 'approvals' && waiting ? waiting : undefined,
        }))}
      />
      <TabPanel id={tab}>
        <View />
      </TabPanel>
    </MyShell>
  );
}
