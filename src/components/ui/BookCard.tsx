import { Link } from 'react-router-dom';
import type { Book } from '@/data/types';
import { useService } from '@/hooks/useService';
import { useL, useT } from '@/i18n';
import { hash, starPoints } from '@/lib/kashi';
import { textAttrs } from '@/lib/text';
import { getSubjects } from '@/services/catalogue';
import { Status, T } from '.';

export function useSubjects() {
  const { data } = useService(getSubjects);
  const l = useL();
  return {
    list: data ?? [],
    name: (id: string) => {
      const s = data?.find((x) => x.id === id);
      return s ? l(s.name) : '';
    },
    color: (id: string) => data?.find((x) => x.id === id)?.color ?? '#2346A8',
  };
}

function Pattern({ kind, seed }: { kind: number; seed: number }) {
  const stroke = { fill: 'none', stroke: 'currentColor', strokeWidth: 1 };
  switch (kind) {
    case 0:
      return (
        <>
          {[46, 36, 26, 16, 7].map((r, i) => (
            <polygon
              key={r}
              points={starPoints(50, 96, r, 0.765, i % 2 ? 0 : 22.5)}
              {...stroke}
              strokeWidth={1.6}
            />
          ))}
        </>
      );
    case 1:
      return (
        <>
          {Array.from({ length: 20 }, (_, i) => (
            <polygon
              key={i}
              points={starPoints((i % 4) * 28 + 8, 72 + Math.floor(i / 4) * 17, 8)}
              fill="currentColor"
              opacity={((i * 7 + seed) % 5) / 6 + 0.12}
            />
          ))}
        </>
      );
    case 2:
      return (
        <>
          {Array.from({ length: 9 }, (_, i) => (
            <path
              key={i}
              d={`M-5 ${74 + i * 9} Q 25 ${62 + i * 9 + (seed % 9)} 50 ${74 + i * 9} T 105 ${74 + i * 9}`}
              {...stroke}
              strokeWidth={1.6}
            />
          ))}
        </>
      );
    case 3:
      return (
        <>
          {Array.from({ length: 7 }, (_, i) => (
            <path
              key={i}
              d={`M${14 + i * 5} 150 V${104 - i * 6} Q50 ${70 - i * 6} ${86 - i * 5} ${104 - i * 6} V150`}
              {...stroke}
              strokeWidth={1.5}
            />
          ))}
        </>
      );
    case 4:
      return (
        <>
          <circle cx={30 + (seed % 40)} cy="92" r="24" fill="currentColor" opacity=".85" />
          {Array.from({ length: 6 }, (_, i) => (
            <path key={i} d={`M0 ${104 + i * 8} H100`} stroke="currentColor" strokeWidth={1 + i * 0.7} />
          ))}
        </>
      );
    default:
      return (
        <>
          {Array.from({ length: 11 }, (_, i) => (
            <path key={i} d={`M50 150 L${i * 10} 66`} {...stroke} />
          ))}
          <polygon points={starPoints(50, 78, 14)} fill="currentColor" />
        </>
      );
  }
}
/** Generated cover: subject colour, one of six patterns, title set in the book's own script. */
export function Cover({
  book,
  className = '',
  lens = true,
}: {
  book: Pick<Book, 'id' | 'title' | 'author' | 'subject'>;
  className?: string;
  lens?: boolean;
}) {
  const { color } = useSubjects();
  const h = hash(book.id);
  const accent = ['#F6F0E3', '#E9A93B', '#8FE0D6', '#F6C9B4'][h % 4];
  const { lang, dir } = textAttrs(book.title);
  const size =
    book.title.length > 42 ? 'text-[9cqw]' : book.title.length > 24 ? 'text-[10.5cqw]' : 'text-[13cqw]';
  return (
    <div
      data-lens={lens || undefined}
      aria-hidden
      className={`relative aspect-[2/3] select-none overflow-hidden rounded-[2px_5px_5px_2px] text-[#fffdf6] shadow-md ${className}`}
      style={{ background: color(book.subject), containerType: 'inline-size' }}
    >
      <svg viewBox="0 0 100 150" className="absolute inset-0 size-full" style={{ color: accent }}>
        <Pattern kind={h % 6} seed={h % 97} />
      </svg>
      <div
        className="absolute inset-x-0 top-0 p-[7cqw]"
        lang={lang}
        dir={dir}
        style={{ background: `linear-gradient(${color(book.subject)} 78%, transparent)` }}
      >
        <p className={`font-display ${size}`} style={{ lineHeight: lang === 'ur' ? 1.75 : 1.08 }}>
          {book.title}
        </p>
        <p className="mt-[3cqw] pb-[6cqw] text-[6.5cqw]" style={{ lineHeight: lang === 'ur' ? 1.9 : 1.3 }}>
          {book.author}
        </p>
      </div>
      <div className="absolute inset-y-0 left-0 w-[5%] bg-linear-to-r from-black/35 to-transparent" />
    </div>
  );
}
export const isAvailable = (b: Book) =>
  b.format === 'ebook' || b.copies.katchery.available + b.copies.mattital.available > 0;
export function Availability({ book }: { book: Book }) {
  const { t } = useT();
  if (book.format === 'ebook') return <Status tone="ok">{t('book.ebook')}</Status>;
  return isAvailable(book) ? (
    <Status tone="ok">{t('book.onShelf')}</Status>
  ) : (
    <Status tone="clay">{t('book.allOut')}</Status>
  );
}
/** A catalogue card pulled from the drawer. */
export function BookCard({ book, as: H = 'h3' }: { book: Book; as?: 'h2' | 'h3' }) {
  const { name } = useSubjects();
  return (
    <article className="index-card flex h-full flex-col p-4">
      <p className="flex items-center justify-between gap-2 pb-3">
        <span className="call truncate">{book.callNumber}</span>
      </p>
      <div className="mt-3 flex grow gap-4">
        <Cover book={book} className="w-20 shrink-0 self-start sm:w-24" />
        <div className="flex min-w-0 flex-col items-start gap-1">
          <H className="text-[1.12rem]!">
            <Link to={`/book/${book.id}`} className="after:absolute after:inset-0">
              <T>{book.title}</T>
            </Link>
          </H>
          <p className="text-sm text-muted">
            <T>{book.author}</T>, {book.year}
          </p>
          <p className="text-sm text-muted">{name(book.subject)}</p>
          <div className="mt-auto pt-2">
            <Availability book={book} />
          </div>
        </div>
      </div>
    </article>
  );
}
