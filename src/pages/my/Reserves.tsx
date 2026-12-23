import { X } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { MyShell, useUser } from '@/components/layout/MyShell';
import { Empty, Field, T } from '@/components/ui';
import { Cover } from '@/components/ui/BookCard';
import { toast } from '@/components/ui/toast';
import type { Book } from '@/data/types';
import { useService } from '@/hooks/useService';
import { useT } from '@/i18n';
import { normalise } from '@/lib/text';
import { getBooks } from '@/services/catalogue';
import { addList, getLists, removeList } from '@/services/community';

/** Type to find a book, then add it. Used by faculty lists. */
function BookPicker({
  books,
  chosen,
  onChange,
}: {
  books: Book[];
  chosen: string[];
  onChange: (ids: string[]) => void;
}) {
  const { t } = useT();
  const [q, setQ] = useState('');
  const n = normalise(q);
  const hits =
    n.length > 1
      ? books
          .filter(
            (b) =>
              !chosen.includes(b.id) && normalise(`${b.title} ${b.titleLatin ?? ''} ${b.author}`).includes(n),
          )
          .slice(0, 5)
      : [];
  return (
    <div>
      <Field label={t('reserves.add')}>
        {(p) => (
          <input
            {...p}
            type="search"
            dir="auto"
            className="field"
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
        )}
      </Field>
      <ul className="mt-2">
        {hits.map((b) => (
          <li key={b.id}>
            <button
              type="button"
              className="w-full rounded-sm px-2 py-2 text-start hover:bg-sunken"
              onClick={() => {
                onChange([...chosen, b.id]);
                setQ('');
              }}
            >
              + <T>{b.title}</T>
            </button>
          </li>
        ))}
      </ul>
      <ul className="mt-2 flex flex-wrap gap-2">
        {chosen.map((id) => {
          const b = books.find((x) => x.id === id);
          return (
            b && (
              <li key={id} className="chip">
                <T>{b.title}</T>
                <button
                  type="button"
                  aria-label={`${t('common.remove')}: ${b.title}`}
                  onClick={() => onChange(chosen.filter((x) => x !== id))}
                >
                  <X aria-hidden className="size-4" />
                </button>
              </li>
            )
          );
        })}
      </ul>
    </div>
  );
}
export default function Reserves() {
  const { t } = useT();
  const user = useUser();
  const { data: lists } = useService(getLists);
  const { data: books } = useService(getBooks);
  const empty = { course: '', title: '', note: '', bookIds: [] as string[] };
  const [draft, setDraft] = useState(empty);
  return (
    <MyShell page="reserves">
      <div className={`grid gap-12 ${user.role === 'faculty' ? 'lg:grid-cols-[1fr_24rem]' : ''}`}>
        <div className="min-w-0">
          {lists && !lists.length && <Empty title={t('reserves.none')} />}
          <ul className="grid gap-12">
            {lists?.map((x) => (
              <li key={x.id} className="border-t pt-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="call text-link">{x.course}</p>
                    <h2 className="text-3xl!">
                      <T>{x.title}</T>
                    </h2>
                    {x.note && (
                      <p className="mt-1 text-muted">
                        <T>{x.note}</T>
                      </p>
                    )}
                  </div>
                  {x.ownerId === user.id && (
                    <button
                      type="button"
                      className="btn btn-ghost btn-sm"
                      onClick={() => void removeList(x.id)}
                    >
                      {t('common.remove')}
                      <span className="sr-only">: {x.title}</span>
                    </button>
                  )}
                </div>
                <ul className="mt-5 flex flex-wrap gap-6">
                  {x.bookIds.map((id) => {
                    const b = books?.find((y) => y.id === id);
                    return (
                      b && (
                        <li key={id} className="w-36">
                          <Link to={`/book/${id}`} aria-label={`${b.title} ${b.author}`}>
                            <Cover book={b} />
                          </Link>
                          <p className="call mt-2 text-muted">{b.callNumber}</p>
                        </li>
                      )
                    );
                  })}
                </ul>
              </li>
            ))}
          </ul>
        </div>
        {user.role === 'faculty' && (
          <form
            className="card grid content-start gap-5 self-start p-6"
            onSubmit={(e) => {
              e.preventDefault();
              if (!draft.bookIds.length) return toast(t('reserves.needBook'));
              void addList({ ...draft, ownerId: user.id }).then(() => {
                setDraft(empty);
                toast(t('reserves.published'));
              });
            }}
          >
            <h2 className="text-2xl!">{t('reserves.new')}</h2>
            <Field label={t('papers.code')}>
              {(p) => (
                <input
                  {...p}
                  required
                  className="field call text-base!"
                  value={draft.course}
                  onChange={(e) => setDraft({ ...draft, course: e.target.value })}
                />
              )}
            </Field>
            <Field label={t('reserves.title')}>
              {(p) => (
                <input
                  {...p}
                  required
                  dir="auto"
                  className="field"
                  value={draft.title}
                  onChange={(e) => setDraft({ ...draft, title: e.target.value })}
                />
              )}
            </Field>
            <Field label={t('reserves.note')}>
              {(p) => (
                <input
                  {...p}
                  dir="auto"
                  className="field"
                  value={draft.note}
                  onChange={(e) => setDraft({ ...draft, note: e.target.value })}
                />
              )}
            </Field>
            <BookPicker
              books={books ?? []}
              chosen={draft.bookIds}
              onChange={(bookIds) => setDraft({ ...draft, bookIds })}
            />
            <button className="btn">{t('reserves.publish')}</button>
          </form>
        )}
      </div>
    </MyShell>
  );
}
