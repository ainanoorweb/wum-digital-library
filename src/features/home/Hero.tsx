import { useEffect, useRef, type CSSProperties } from 'react';
import { Link } from 'react-router-dom';
import { InkReveal } from '@/components/motion';
import { Motto } from '@/components/layout/Footer';
import { useT } from '@/i18n';
import { starPoints, tileField } from '@/lib/kashi';
import { useMotionOk } from '@/lib/prefs';
import { SearchBar } from '../SearchBar';

// A few catalogue titles, fixed here so that the hero paints without waiting for the catalogue.
const spines: { id: string; title: string; color: string; ink: string; h: number; w: number }[] = [
  { id: 'b118', title: 'Principles of Parasitology', color: '#7A5B2E', ink: '#F6F0E3', h: 84, w: 40 },
  { id: 'b002', title: 'Reading Against the River', color: '#2346A8', ink: '#F6F0E3', h: 96, w: 50 },
  { id: 'b106', title: 'Mango: A Botanical Biography', color: '#36B5A8', ink: '#14162B', h: 90, w: 46 },
  { id: 'b136', title: 'Kashi: The Blue Hands of Multan', color: '#F6F0E3', ink: '#2346A8', h: 100, w: 58 },
  { id: 'b082', title: 'Algorithms at the Loom', color: '#A8436A', ink: '#F6F0E3', h: 92, w: 48 },
  { id: 'b066', title: 'Courtyards', color: '#C65A3A', ink: '#14162B', h: 88, w: 44 },
  { id: 'b122', title: 'The Geometry of Kashi Tiles', color: '#E9A93B', ink: '#14162B', h: 97, w: 52 },
];

/** Book spines fanned like a hand of cards. The stack tilts towards the pointer and a hovered book rises. */
function SpineFan() {
  const { t } = useT();
  const ref = useRef<HTMLUListElement>(null);
  const ok = useMotionOk();
  useEffect(() => {
    if (!ok || !matchMedia('(pointer: fine)').matches) return;
    let raf = 0;
    const move = (e: PointerEvent) => {
      raf ||= requestAnimationFrame(() => {
        raf = 0;
        ref.current?.style.setProperty('--ry', `${(e.clientX / innerWidth - 0.5) * 22 - 14}deg`);
        ref.current?.style.setProperty('--rx', `${(0.5 - e.clientY / innerHeight) * 12 + 4}deg`);
      });
    };
    addEventListener('pointermove', move, { passive: true });
    return () => {
      removeEventListener('pointermove', move);
      cancelAnimationFrame(raf);
    };
  }, [ok]);
  const mid = (spines.length - 1) / 2;
  return (
    <div className="spine-stage" dir="ltr">
      <ul ref={ref} aria-label={t('hero.shelf')} className="spine-fan">
        {spines.map((b, i) => (
          <li
            key={b.id}
            style={
              {
                '--a': `${(i - mid) * 9.5}deg`,
                '--z': `${-Math.abs(i - mid) * 14}px`,
                '--h': b.h / 100,
                '--w': `${b.w}px`,
                '--c': b.color,
                '--t': b.ink,
                '--i': i,
              } as CSSProperties
            }
          >
            <Link to={`/book/${b.id}`} className="spine">
              <span className="spine-face">
                <svg viewBox="0 0 20 20" width="20" height="20" aria-hidden>
                  <polygon points={starPoints(10, 10, 9)} fill="none" stroke="currentColor" />
                </svg>
                <span className="font-display" lang="en">
                  {b.title}
                </span>
                <span aria-hidden className="call text-[0.65rem]">
                  WUM
                </span>
              </span>
              <span aria-hidden className="spine-side" />
              <span aria-hidden className="spine-top" />
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
export function Hero() {
  const { t } = useT();
  return (
    <section className="on-ink relative isolate overflow-hidden">
      <div
        aria-hidden
        className="absolute inset-0 -z-10 animate-[drift_40s_linear_infinite]"
        style={{ backgroundImage: tileField('#36B5A8', 0.2), backgroundSize: '160px' }}
      />
      <div
        aria-hidden
        className="absolute inset-0 -z-10 bg-linear-to-r from-ink via-ink/75 to-transparent rtl:bg-linear-to-l"
      />
      <div className="wrap grid items-center gap-x-6 gap-y-8 pt-10 pb-14 lg:min-h-[min(46rem,calc(100vh-7rem))] lg:grid-cols-[1.35fr_1fr]">
        <div className="relative z-10">
          <InkReveal as="h1" className="hero-title">
            {t('hero.title')}
          </InkReveal>
          <Motto className="mt-7" />
          <div className="mt-8 max-w-2xl">
            <SearchBar />
            <p className="mt-3 text-sm text-muted">{t('hero.hint')}</p>
          </div>
        </div>
        <SpineFan />
      </div>
    </section>
  );
}
