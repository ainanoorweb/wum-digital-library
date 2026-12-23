import { useEffect, useRef } from 'react';
import { InkReveal } from '@/components/motion';
import { useT } from '@/i18n';
import { loadGsap } from '@/lib/gsap';
import { starPoints } from '@/lib/kashi';
import { useMotionOk } from '@/lib/prefs';

const stops = [
  { time: '08:00', key: 'open', sky: '#36B5A8' },
  { time: '10:15', key: 'search', sky: '#2346A8' },
  { time: '11:30', key: 'busy', sky: '#E9A93B' },
  { time: '13:30', key: 'break', sky: '#C65A3A' },
  { time: '14:45', key: 'cabin', sky: '#A8436A' },
  { time: '16:00', key: 'close', sky: '#14162B' },
] as const;
const hourOf = (s: string) => Number(s.slice(0, 2)) + Number(s.slice(3)) / 60;

/** Original line drawings, one per hour: a window whose sun crosses the arch as the day passes. */
function Scene({ i }: { i: number }) {
  const x = 40 + i * 24;
  const y = 92 - Math.sin((i / 5) * Math.PI) * 48;
  return (
    <svg viewBox="0 0 200 180" className="w-full" aria-hidden>
      <defs>
        <clipPath id={`arch${i}`}>
          <path d="M20 180 V84 Q20 44 100 10 Q180 44 180 84 V180Z" />
        </clipPath>
      </defs>
      <g clipPath={`url(#arch${i})`}>
        <rect width="200" height="180" fill={stops[i].sky} />
        <polygon points={starPoints(x, y, 17)} fill={i === 5 ? '#F6F0E3' : i === 2 ? '#C65A3A' : '#E9A93B'} />
        <path
          d="M0 142 h34 v-22 h14 v-9 a17 17 0 0 1 34 0 v9 h12 v22 h28 v-14 h22 v-26 l7 -12 7 12 v26 h42 v80 H0Z"
          fill="#14162B"
          opacity={i === 5 ? 0.55 : 0.8}
        />
        <path d="M0 152h200" stroke="#F6F0E3" strokeWidth="2" />
        {Array.from({ length: 8 }, (_, k) => (
          <rect
            key={k}
            x={26 + k * 19}
            y={158 - ((k * 7 + i * 5) % 9)}
            width={11 + (k % 3) * 2}
            height="40"
            fill={['#F6F0E3', '#C65A3A', '#36B5A8', '#E9A93B'][(k + i) % 4]}
          />
        ))}
      </g>
      <path
        d="M20 180 V84 Q20 44 100 10 Q180 44 180 84 V180"
        fill="none"
        stroke="currentColor"
        strokeWidth="3"
      />
    </svg>
  );
}
/** Pinned walk through one library day. Without motion it is an ordinary swipeable row. */
export function DayInLibrary() {
  const { t } = useT();
  const ok = useMotionOk();
  const root = useRef<HTMLElement>(null);
  const track = useRef<HTMLOListElement>(null);
  const hand = useRef<SVGGElement>(null);
  useEffect(() => {
    if (!ok || !matchMedia('(min-width: 1024px)').matches) return;
    let revert: (() => void) | undefined;
    let live = true;
    void loadGsap().then(({ gsap, ScrollTrigger }) => {
      if (!live || !root.current || !track.current) return;
      const ctx = gsap.context(() => {
        const rtl = document.documentElement.dir === 'rtl' ? 1 : -1;
        const distance = () =>
          Math.max(0, track.current!.scrollWidth - track.current!.parentElement!.clientWidth);
        const st = {
          trigger: root.current,
          start: 'top top+=72',
          end: () => `+=${distance() * 1.15}`,
          scrub: 0.4,
          pin: true,
          invalidateOnRefresh: true,
        };
        gsap
          .timeline({ scrollTrigger: st })
          .to(track.current, { x: () => rtl * distance(), ease: 'none' }, 0)
          .to(hand.current, { rotation: 240, svgOrigin: '50 50', ease: 'none' }, 0);
      }, root);
      const ro = new ResizeObserver(() => ScrollTrigger.refresh());
      ro.observe(track.current);
      revert = () => {
        ro.disconnect();
        ctx.revert();
      };
    });
    return () => {
      live = false;
      revert?.();
    };
  }, [ok]);
  return (
    <section ref={root} aria-labelledby="day-h" className="overflow-hidden bg-bg py-14">
      <div className="wrap flex items-end justify-between gap-6">
        <InkReveal id="day-h">{t('day.title')}</InkReveal>
        <svg viewBox="0 0 100 100" className="hidden size-24 lg:block" aria-hidden>
          <polygon points={starPoints(50, 50, 48)} fill="var(--surface)" stroke="currentColor" />
          {Array.from({ length: 12 }, (_, i) => (
            <path
              key={i}
              d="M50 14v6"
              stroke="currentColor"
              strokeWidth="2"
              transform={`rotate(${i * 30} 50 50)`}
            />
          ))}
          <g ref={hand}>
            <path
              d="M50 50 V24"
              stroke="var(--clay)"
              strokeWidth="4"
              strokeLinecap="round"
              transform="rotate(240 50 50)"
            />
          </g>
          <circle cx="50" cy="50" r="4" fill="var(--clay)" />
        </svg>
      </div>
      <div className={`mt-8 ${ok ? 'max-lg:overflow-x-auto' : 'overflow-x-auto'}`} data-lenis-prevent-touch>
        <ol ref={track} tabIndex={-1} className="flex w-max gap-6 px-[clamp(1rem,4vw,4rem)] pb-3">
          {stops.map((s, i) => (
            <li key={s.key} className="flex w-[min(78vw,27rem)] flex-col">
              <Scene i={i} />
              <div className="border-t-2 border-current pt-4">
                <p className="call text-3xl!">{s.time}</p>
                <h3 className="mt-1 text-2xl!">{t(`day.${s.key}`)}</h3>
                <p className="mt-2 text-muted">{t(`day.${s.key}Text`)}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
      <p className="sr-only">{t('day.span', { h: hourOf('16:00') - hourOf('08:00') })}</p>
    </section>
  );
}
