import { Bookmark, BookOpen, MapPin } from 'lucide-react';
import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { InkReveal, TileDivider } from '@/components/motion';
import { Failed, Field, Loading, Modal, Rating, T } from '@/components/ui';
import { BookCard, Cover, useSubjects } from '@/components/ui/BookCard';
import { toast } from '@/components/ui/toast';
import type { Campus } from '@/data/types';
import { CiteBox } from '@/features/CiteBox';
import { ShelfMap } from '@/features/ShelfMap';
import { useMeta } from '@/hooks/useMeta';
import { useService } from '@/hooks/useService';
import { useL, useLang, useT } from '@/i18n';
import { locateShelf } from '@/lib/shelves';
import { textAttrs } from '@/lib/text';
import { formatDate } from '@/lib/time';
import { useSession } from '@/services/auth';
import { getBook, getRelated } from '@/services/catalogue';
import { addReview, getReviews } from '@/services/community';
import { getHolds, getSaved, placeHold, toggleSaved } from '@/services/loans';
import { NotFound } from './Info';

export default function BookPage() {
  const { id = '' } = useParams();
  const { t } = useT();
  const l = useL();
  const lang = useLang();
  const go = useNavigate();
  const user = useSession((s) => s.user);
  const { name } = useSubjects();
  const { data: book, error } = useService(() => getBook(id), [id]);
  const { data: related } = useService(async () => (book ? getRelated(book) : []), [book?.id]);
  const { data: reviews } = useService(() => getReviews(id), [id]);
  const { data: mine } = useService(
    async () =>
      user
        ? {
            saved: (await getSaved(user.id)).some((b) => b.id === id),
            held: (await getHolds(user.id)).some((h) => h.bookId === id),
          }
        : null,
    [user?.id, id],
  );
  const [map, setMap] = useState<Campus | null>(null);
  const [rating, setRating] = useState(5);
  const [text, setText] = useState('');
  useMeta(book?.title ?? t('type.book'), book ? l(book.description) : undefined);

  if (error)
    return (
      <div className="wrap py-20">
        <Failed />
      </div>
    );
  if (book === undefined)
    return (
      <div className="wrap py-20">
        <Loading className="h-[70vh]" />
      </div>
    );
  if (book === null) return <NotFound />;
  const signIn = () => go(`/login?next=${encodeURIComponent(`/book/${id}`)}`);
  const facts: [string, React.ReactNode][] = [
    [
      'call',
      <span key="c" className="call">
        {book.callNumber}
      </span>,
    ],
    [
      'subject',
      <Link key="s" className="link" to={`/search?subject=${book.subject}`}>
        {name(book.subject)}
      </Link>,
    ],
    ['published', `${book.publisher}, ${book.year}`],
    ['edition', book.edition],
    ['pages', book.pages || '-'],
    ['language', t(`language.${book.language}`)],
    [
      'isbn',
      <span key="i" className="call">
        {book.isbn || '-'}
      </span>,
    ],
  ];
  return (
    <>
      <div className="wrap grid gap-10 py-12 md:py-16 lg:grid-cols-[minmax(14rem,24rem)_1fr] lg:gap-16">
        <div>
          <Cover book={book} className="mx-auto w-full max-w-72 lg:max-w-none" />
        </div>
        <div>
          <InkReveal as="h1" className="text-[clamp(2.2rem,5vw,4.6rem)]!">
            <T>{book.title}</T>
          </InkReveal>
          {book.titleLatin && (
            <p lang="en" dir="ltr" className="mt-1 text-lg text-muted rtl:text-right">
              {book.titleLatin}
            </p>
          )}
          <p className="mt-3 text-xl">
            <T>{book.author}</T>
            {book.authorLatin && (
              <span className="text-muted" lang="en">
                {' '}
                ({book.authorLatin})
              </span>
            )}
          </p>
          {book.rating > 0 && (
            <p className="mt-2 flex items-center gap-2 text-sm text-muted">
              <Rating value={book.rating} /> {book.rating}
            </p>
          )}
          <p className="prose-w mt-5 text-lg">{l(book.description)}</p>
          <div className="mt-6 flex flex-wrap gap-3">
            {book.textId && (
              <Link to={`/my/reader/${book.id}`} className="btn">
                <BookOpen aria-hidden className="size-5" />
                {t('book.read')}
              </Link>
            )}
            <button
              type="button"
              className="btn btn-ghost"
              aria-pressed={mine?.saved ?? false}
              onClick={() =>
                user
                  ? void toggleSaved(user.id, book.id).then(() =>
                      toast(t(mine?.saved ? 'book.unsaved' : 'book.savedToast')),
                    )
                  : signIn()
              }
            >
              <Bookmark aria-hidden className={`size-5 ${mine?.saved ? 'fill-current' : ''}`} />
              {t(mine?.saved ? 'book.saved' : 'book.save')}
            </button>
          </div>

          <div className="index-card mt-9 p-5">
            <h2 className="call pb-4 text-base! font-normal!">{book.callNumber}</h2>
            <dl className="mt-3 grid gap-x-8 gap-y-3 sm:grid-cols-2">
              {facts.map(([k, v]) => (
                <div key={k} className="grid grid-cols-[7.5rem_1fr] gap-2">
                  <dt className="text-muted">{t(`book.${k}`)}</dt>
                  <dd>{v}</dd>
                </div>
              ))}
            </dl>
          </div>

          {book.format === 'print' && (
            <section aria-labelledby="where-h" className="mt-9">
              <h2 id="where-h" className="text-3xl!">
                {t('book.where')}
              </h2>
              <ul className="mt-3 divide-y border-y">
                {(['katchery', 'mattital'] as const).map((c) => {
                  const { total, available } = book.copies[c];
                  return (
                    <li key={c} className="flex flex-wrap items-center gap-x-6 gap-y-3 py-4">
                      <div className="grow">
                        <p className="font-semibold">{t(`campus.${c}`)}</p>
                        <p className={`text-sm ${available ? 'text-ok' : 'text-muted'}`}>
                          {total ? t('book.copies', { available, total }) : t('book.noCopies')}
                        </p>
                      </div>
                      {total > 0 && locateShelf(book.callNumber, c) && (
                        <button type="button" className="btn btn-ghost btn-sm" onClick={() => setMap(c)}>
                          <MapPin aria-hidden className="size-4" />
                          {t('book.find')}
                        </button>
                      )}
                      {total > 0 && (
                        <button
                          type="button"
                          className="btn btn-sm"
                          disabled={mine?.held}
                          onClick={() =>
                            user
                              ? void placeHold(user.id, book, c).then(() => toast(t('book.heldToast')))
                              : signIn()
                          }
                        >
                          {t(mine?.held ? 'book.held' : 'book.hold')}
                        </button>
                      )}
                    </li>
                  );
                })}
              </ul>
            </section>
          )}
          <section aria-labelledby="cite-h" className="mt-9">
            <h2 id="cite-h" className="mb-3 text-3xl!">
              {t('cite.title')}
            </h2>
            <CiteBox book={book} />
          </section>
        </div>
      </div>
      <TileDivider />
      <div className="wrap grid gap-14 py-10 lg:grid-cols-[1fr_1.6fr]">
        <section aria-labelledby="rev-h">
          <h2 id="rev-h">{t('reviews.title')}</h2>
          {reviews && !reviews.length && <p className="mt-3 text-muted">{t('reviews.none')}</p>}
          <ul className="mt-4 divide-y">
            {reviews?.map((r) => (
              <li key={r.id} className="py-4">
                <p className="flex flex-wrap items-center gap-x-3">
                  <strong>{r.name}</strong>
                  <Rating value={r.rating} />
                  <span className="text-sm text-muted">{formatDate(r.at, lang)}</span>
                </p>
                <p className="mt-1" {...textAttrs(r.text)}>
                  {r.text}
                </p>
              </li>
            ))}
          </ul>
          {user ? (
            <form
              className="card mt-4 grid gap-4 p-5"
              onSubmit={(e) => {
                e.preventDefault();
                void addReview(user, book.id, rating, text.trim()).then(() => {
                  setText('');
                  toast(t('reviews.thanks'));
                });
              }}
            >
              <Field label={t('reviews.rating')}>
                {(p) => (
                  <select
                    {...p}
                    className="field"
                    value={rating}
                    onChange={(e) => setRating(Number(e.target.value))}
                  >
                    {[5, 4, 3, 2, 1].map((n) => (
                      <option key={n} value={n}>
                        {t('common.ratingOf', { value: n })}
                      </option>
                    ))}
                  </select>
                )}
              </Field>
              <Field label={t('reviews.text')} hint={t('reviews.hint')}>
                {(p) => (
                  <textarea
                    {...p}
                    required
                    minLength={4}
                    maxLength={500}
                    dir="auto"
                    className="field"
                    value={text}
                    onChange={(e) => setText(e.target.value)}
                  />
                )}
              </Field>
              <button className="btn justify-self-start">{t('reviews.post')}</button>
            </form>
          ) : (
            <button type="button" className="btn btn-ghost mt-4" onClick={signIn}>
              {t('reviews.signIn')}
            </button>
          )}
        </section>
        <section aria-labelledby="rel-h">
          <h2 id="rel-h">{t('book.related')}</h2>
          <ul className="mt-6 grid gap-5 sm:grid-cols-2">
            {related?.map((b) => (
              <li key={b.id}>
                <BookCard book={b} />
              </li>
            ))}
          </ul>
        </section>
      </div>
      <Modal
        open={map !== null}
        onClose={() => setMap(null)}
        title={t('shelf.title')}
        className="w-[min(96vw,56rem)]"
      >
        {map && <ShelfMap callNumber={book.callNumber} campus={map} />}
      </Modal>
    </>
  );
}
