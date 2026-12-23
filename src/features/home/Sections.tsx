import { ArrowRight, Pause, Play } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { CountUp, InkReveal, Magnetic, ParallaxLayer, SplitText } from '@/components/motion';
import { StarMap2D } from '@/components/three/StarMap2D';
import { Glyph, KashiStar, Loading, SampleNote, T } from '@/components/ui';
import { Cover, useSubjects } from '@/components/ui/BookCard';
import { useService } from '@/hooks/useService';
import { useL, useLang, useT } from '@/i18n';
import { tileField } from '@/lib/kashi';
import { useMotionOk } from '@/lib/prefs';
import { formatDate } from '@/lib/time';
import { eventDate } from '@/lib/events';
import {
  getBooks,
  getEvents,
  getHeritage,
  getNewArrivals,
  getResources,
  getSubjects,
  getTheses,
  getWishlist,
} from '@/services/catalogue';

const Arrow = () => <ArrowRight aria-hidden className="flip-rtl size-5" />;

export function QuickLinks() {
  const { t } = useT();
  const links = [
    ['remote', '/remote-access'],
    ['bookings', '/my/bookings'],
    ['papers', '/my/papers'],
    ['guides', '/research-guides'],
    ['contact', '/contact'],
  ];
  return (
    <nav aria-label={t('home.quick')} className="flex flex-col">
      <h2 className="text-3xl!">{t('home.quick')}</h2>
      <ul className="mt-3 divide-y border-y">
        {links.map(([k, to]) => (
          <li key={k}>
            <Link to={to} className="group flex items-center justify-between gap-4 py-3.5">
              <span>
                <span className="font-display wonk block text-xl">{t(`quick.${k}`)}</span>
                <span className="text-sm text-muted">{t(`quick.${k}Text`)}</span>
              </span>
              <span className="transition-transform duration-300 group-hover:translate-x-1.5 rtl:group-hover:-translate-x-1.5">
                <Arrow />
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
export function SkyTeaser() {
  const { t } = useT();
  const { data: subjects } = useService(getSubjects);
  const { data: books } = useService(getBooks);
  const { data: theses } = useService(getTheses);
  const { data: resources } = useService(getResources);
  const { data: heritage } = useService(getHeritage);
  const [active, setActive] = useState<string | null>(null);
  const stats = [
    ['books', books?.length],
    ['theses', theses?.length],
    ['databases', resources?.length],
    ['heritage', heritage?.length],
  ] as const;
  return (
    <section aria-labelledby="sky-h" className="on-ink overflow-hidden py-16 md:py-24">
      <div className="wrap">
        <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr] lg:items-end">
          <InkReveal id="sky-h" className="text-[clamp(2.6rem,7vw,7rem)]!">
            {t('sky.title')}
          </InkReveal>
          <div>
            <SplitText text={t('sky.text')} className="text-lg text-muted" />
            <Magnetic className="mt-5">
              <Link to="/explore" className="btn btn-saffron">
                {t('sky.cta')}
                <Arrow />
              </Link>
            </Magnetic>
          </div>
        </div>
        <div className="scroll-x mt-8 min-h-80">
          <div className="min-w-[46rem]">
            {subjects && books ? (
              <StarMap2D subjects={subjects} books={books} active={active} onSubject={setActive} />
            ) : (
              <Loading className="h-80" />
            )}
          </div>
        </div>
        {active && (
          <button type="button" className="btn btn-ghost" onClick={() => setActive(null)}>
            {t('sky.back')}
          </button>
        )}
        <dl className="mt-10 grid grid-cols-2 gap-6 border-t pt-8 lg:grid-cols-4">
          {stats.map(([k, n]) => (
            <div key={k} className="flex flex-col-reverse justify-end">
              <dt className="text-muted">{t(`stats.${k}`)}</dt>
              <dd className="text-5xl text-gold md:text-6xl">{n ? <CountUp value={n} /> : ' '}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
export function Arrivals() {
  const { t } = useT();
  const ok = useMotionOk();
  const [paused, setPaused] = useState(false);
  const { data: books } = useService(() => getNewArrivals(14));
  const row = (hidden: boolean) => (
    <ul
      aria-hidden={hidden || undefined}
      inert={hidden ? '' : undefined}
      className="flex shrink-0 gap-7 pe-7"
    >
      {books?.map((b) => (
        <li key={b.id} className="w-40 md:w-52">
          <Link
            to={`/book/${b.id}`}
            aria-label={`${b.title} ${b.author}`}
            className="block transition-transform duration-500 ease-(--ease) hover:-translate-y-2"
          >
            <Cover book={b} />
            <span className="call mt-3 block text-muted">{b.callNumber}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
  return (
    <section aria-labelledby="new-h" className="py-16 md:py-24">
      <div className="wrap flex flex-wrap items-end justify-between gap-4">
        <InkReveal id="new-h">{t('arrivals.title')}</InkReveal>
        {ok && (
          <button type="button" className="btn btn-ghost btn-sm" onClick={() => setPaused(!paused)}>
            {paused ? <Play aria-hidden className="size-4" /> : <Pause aria-hidden className="size-4" />}
            {t(paused ? 'arrivals.play' : 'arrivals.pause')}
          </button>
        )}
      </div>
      {/* The track runs left to right in both languages, so the loop stays seamless; each cover keeps its own direction. */}
      <div
        dir="ltr"
        data-paused={paused}
        className={`marquee mt-8 min-h-72 ${ok ? 'overflow-hidden' : 'overflow-x-auto'} py-3`}
      >
        <div className="marquee-track flex w-max">
          {row(false)}
          {ok && row(true)}
        </div>
      </div>
    </section>
  );
}
export function HerPreview() {
  const { t } = useT();
  const { name } = useSubjects();
  const { data } = useService(getTheses);
  return (
    <section
      aria-labelledby="her-h"
      className="relative overflow-hidden bg-rosewood py-16 text-white md:py-24"
    >
      <ParallaxLayer speed={-0.1} className="absolute -end-24 -top-10 text-black/15">
        <KashiStar className="size-[34rem]" colors={['currentColor', '#A8436A', 'currentColor', '#A8436A']} />
      </ParallaxLayer>
      <div className="wrap relative">
        <InkReveal id="her-h" className="text-[clamp(2.6rem,7vw,7rem)]!">
          {t('her.title')}
        </InkReveal>
        <p className="mt-4 max-w-[52ch] text-lg">{t('her.text')}</p>
        <ol className="mt-10 border-t border-white/50">
          {data
            ?.filter((_, i) => [3, 22, 29, 34].includes(i))
            .map((x) => (
              <li key={x.id}>
                <Link
                  to={`/her-research?item=${x.id}`}
                  className="grid gap-x-8 gap-y-1 border-b border-white/50 py-5 transition-[padding] duration-500 ease-(--ease) hover:ps-5 md:grid-cols-[1fr_16rem] md:items-baseline"
                >
                  <span className="font-display text-2xl md:text-3xl">
                    <T>{x.title}</T>
                  </span>
                  <span>
                    {x.author}, {name(x.subject)}, {x.year}
                  </span>
                </Link>
              </li>
            ))}
        </ol>
        <Link to="/her-research" className="btn mt-8 bg-white! text-[#6d2242]!">
          {t('her.cta')}
          <Arrow />
        </Link>
      </div>
    </section>
  );
}
export function EventsAndGift() {
  const { t } = useT();
  const l = useL();
  const lang = useLang();
  const { data: events } = useService(getEvents);
  const { data: wishes } = useService(getWishlist);
  const open = wishes?.filter((w) => w.status === 'open') ?? [];
  return (
    <section className="wrap grid gap-12 py-16 md:py-24 lg:grid-cols-[1.25fr_1fr]">
      <div>
        <InkReveal>{t('home.events')}</InkReveal>
        <ul className="mt-6 divide-y border-y">
          {events?.slice(0, 4).map((e) => {
            const d = eventDate(e);
            return (
              <li key={e.id} className="grid grid-cols-[5.5rem_1fr] gap-4 py-4">
                <p className="call leading-tight">
                  <span className="block text-3xl">{formatDate(d, 'en', { day: '2-digit' })}</span>
                  {formatDate(d, lang, { month: 'short' })}
                </p>
                <div>
                  <h3>{l(e.title)}</h3>
                  <p className="text-sm text-muted">
                    <span className="call">{e.time}</span>, {t(`campus.${e.campus}`)}
                  </p>
                </div>
              </li>
            );
          })}
        </ul>
        <Link to="/events" className="link mt-5 inline-block font-semibold">
          {t('home.allEvents')}
        </Link>
      </div>
      <div className="relative isolate flex flex-col overflow-hidden rounded-md bg-saffron p-7 text-ink md:p-10">
        <div
          aria-hidden
          className="absolute inset-0 -z-10"
          style={{ backgroundImage: tileField('#14162B', 0.13), backgroundSize: '160px' }}
        />
        <InkReveal>{t('gift.title')}</InkReveal>
        <p className="mt-4 text-lg">{t('gift.teaser', { n: open.length })}</p>
        <ul className="mt-5 grow">
          {open.slice(0, 4).map((w) => (
            <li key={w.id} className="font-display border-t border-ink/40 py-3 text-xl">
              <T>{w.title}</T>
            </li>
          ))}
        </ul>
        <Magnetic className="mt-6 self-start">
          <Link to="/gift-a-book" className="btn bg-ink! text-parchment!">
            {t('gift.cta')}
            <Arrow />
          </Link>
        </Magnetic>
      </div>
    </section>
  );
}
export function Voices() {
  const { t } = useT();
  return (
    <section aria-labelledby="voices-h" className="wrap pb-8">
      <h2 id="voices-h" className="sr-only">
        {t('voices.title')}
      </h2>
      <div className="grid gap-10 border-t pt-12 lg:grid-cols-[1.6fr_1fr_1fr]">
        {[1, 2, 3].map((n) => (
          <figure key={n} className="flex flex-col">
            {n === 1 && <Glyph word="ilm" className="mb-5 h-14 w-auto self-start text-link" />}
            <blockquote
              className={`font-display ${n === 1 ? 'text-3xl md:text-[2.7rem] leading-tight' : 'text-xl'}`}
            >
              {t(`voices.q${n}`)}
            </blockquote>
            <figcaption className="mt-4 text-sm text-muted">{t(`voices.by${n}`)}</figcaption>
          </figure>
        ))}
      </div>
      <SampleNote className="mt-8">{t('voices.sample')}</SampleNote>
    </section>
  );
}
