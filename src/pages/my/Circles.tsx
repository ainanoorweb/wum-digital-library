import { Link } from 'react-router-dom';
import { MyShell, useUser } from '@/components/layout/MyShell';
import { Rating, SampleNote, T } from '@/components/ui';
import { Cover } from '@/components/ui/BookCard';
import { toast } from '@/components/ui/toast';
import { useService } from '@/hooks/useService';
import { useL, useT } from '@/i18n';
import { starPoints } from '@/lib/kashi';
import { textAttrs } from '@/lib/text';
import { getBooks } from '@/services/catalogue';
import { getChallenges, getCircles, getReviews, toggleCircle } from '@/services/community';

export default function Circles() {
  const { t } = useT();
  const l = useL();
  const user = useUser();
  const { data: circles } = useService(() => getCircles(user.id), [user.id]);
  const { data: challenges } = useService(() => getChallenges(user.id), [user.id]);
  const { data: reviews } = useService(() => getReviews());
  const { data: books } = useService(getBooks);
  const find = (id: string) => books?.find((b) => b.id === id);
  return (
    <MyShell page="circles">
      <section aria-labelledby="ch">
        <h2 id="ch" className="text-3xl!">
          {t('circles.challenges')}
        </h2>
        <ul className="mt-6 grid grid-cols-2 gap-6 sm:grid-cols-3 lg:grid-cols-5">
          {challenges?.map((c) => (
            <li key={c.id} className="flex flex-col items-center text-center">
              <svg viewBox="0 0 120 120" className="w-32" aria-hidden>
                <polygon points={starPoints(60, 60, 58)} fill="none" stroke="var(--line)" strokeWidth="5" />
                <polygon
                  points={starPoints(60, 60, 58)}
                  fill="none"
                  stroke={c.earned ? 'var(--saffron)' : 'var(--turquoise)'}
                  strokeWidth="5"
                  pathLength="1"
                  strokeDasharray={`${c.done / c.goal} 1`}
                  style={{ transition: 'stroke-dasharray 1s var(--ease)' }}
                />
                <polygon
                  points={starPoints(60, 60, 42, 0.765, 0)}
                  fill={c.earned ? 'var(--saffron)' : 'var(--sunken)'}
                />
                <text
                  x="60"
                  y="68"
                  textAnchor="middle"
                  fontSize="24"
                  fontWeight="600"
                  fill={c.earned ? '#14162B' : 'currentColor'}
                  style={{ fontFamily: 'var(--font-mono)' }}
                >
                  {c.done}/{c.goal}
                </text>
              </svg>
              <p className="font-display mt-2 text-lg leading-snug">{t(`badge.${c.id}`)}</p>
              <p className="text-sm text-muted">{t(c.earned ? 'circles.earned' : `badge.${c.id}Text`)}</p>
            </li>
          ))}
        </ul>
      </section>
      <section aria-labelledby="cl" className="mt-16">
        <h2 id="cl" className="text-3xl!">
          {t('circles.clubs')}
        </h2>
        <ul className="mt-5 grid gap-5 lg:grid-cols-2">
          {circles?.map((c) => {
            const b = find(c.bookId);
            return (
              <li
                key={c.id}
                className={`flex gap-5 rounded-md p-5 ${c.joined ? 'bg-rosewood text-white' : 'card'}`}
              >
                {b && (
                  <Link
                    to={`/book/${b.id}`}
                    aria-label={`${b.title} ${b.author}`}
                    className="w-24 shrink-0 self-start"
                  >
                    <Cover book={b} />
                  </Link>
                )}
                <div className="flex flex-col items-start">
                  <h3 className="text-2xl!">{l(c.name)}</h3>
                  {b && (
                    <p>
                      {t('circles.reading')} <T>{b.title}</T>
                    </p>
                  )}
                  <p className={`text-sm ${c.joined ? '' : 'text-muted'}`}>
                    {l(c.meets)}, {t('circles.members', { n: c.members })}
                  </p>
                  <button
                    type="button"
                    aria-pressed={c.joined}
                    onClick={() =>
                      void toggleCircle(user.id, c.id).then(() =>
                        toast(t(c.joined ? 'circles.left' : 'circles.joined')),
                      )
                    }
                    className={`btn btn-sm mt-auto ${c.joined ? 'bg-white! text-[#6d2242]!' : ''}`}
                  >
                    {t(c.joined ? 'circles.leave' : 'circles.join')}
                    <span className="sr-only">: {l(c.name)}</span>
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      </section>
      <section aria-labelledby="rv" className="mt-16">
        <h2 id="rv" className="text-3xl!">
          {t('circles.reviews')}
        </h2>
        <ul className="mt-5 grid gap-x-12 md:grid-cols-2">
          {reviews?.slice(0, 8).map((r) => {
            const b = find(r.bookId);
            return (
              <li key={r.id} className="border-t py-5">
                <blockquote className="font-display text-xl leading-snug" {...textAttrs(r.text)}>
                  {r.text}
                </blockquote>
                <p className="mt-2 flex flex-wrap items-center gap-x-3 text-sm text-muted">
                  {r.name} <Rating value={r.rating} />
                  {b && (
                    <Link to={`/book/${b.id}`} className="link">
                      <T>{b.title}</T>
                    </Link>
                  )}
                </p>
              </li>
            );
          })}
        </ul>
        <SampleNote className="mt-4">{t('circles.sample')}</SampleNote>
      </section>
    </MyShell>
  );
}
