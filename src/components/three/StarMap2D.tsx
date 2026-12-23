import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import type { Book, Subject } from '@/data/types';
import { useL, useT } from '@/i18n';
import { SKY, sky2d } from '@/lib/constellation';
import { starPoints } from '@/lib/kashi';
import { scriptOf } from '../motion';

/** Flat star map: the fallback for phones, Lite mode, reduced motion and keyboards, and the home page teaser. */
export function StarMap2D({
  subjects,
  books,
  active,
  onSubject,
  hoverCard,
}: {
  subjects: Subject[];
  books: Book[];
  active: string | null;
  onSubject: (id: string | null) => void;
  hoverCard?: (b: Book | null) => void;
}) {
  const { t } = useT();
  const l = useL();
  const go = useNavigate();
  const groups = useMemo(() => sky2d(subjects, books), [subjects, books]);
  const [hot, setHot] = useState<string | null>(null);
  const focus = groups.find((g) => g.subject.id === active);
  const zoom = 3;
  const view = focus
    ? `translate(${SKY.w / 2 - focus.center[0] * zoom}px, ${SKY.h / 2 - focus.center[1] * zoom}px) scale(${zoom})`
    : 'none';
  return (
    <svg
      viewBox={`0 0 ${SKY.w} ${SKY.h}`}
      className="block h-auto w-full select-none"
      role="group"
      aria-label={t('sky.label')}
      style={{ direction: 'ltr' }}
    >
      <g style={{ transform: view, transition: 'transform 1s var(--ease)' }}>
        {groups.map((g) => {
          const on = active === g.subject.id;
          const dim = active !== null && !on;
          return (
            <g key={g.subject.id} opacity={dim ? 0.25 : 1} style={{ transition: 'opacity .5s' }}>
              {g.lines.map(([a, b]) => (
                <line
                  key={`${a}-${b}`}
                  x1={g.stars[a].at[0]}
                  y1={g.stars[a].at[1]}
                  x2={g.stars[b].at[0]}
                  y2={g.stars[b].at[1]}
                  stroke="var(--turquoise)"
                  strokeWidth={hot === g.subject.id || on ? 1.2 : 0.7}
                  opacity={hot === g.subject.id || on ? 1 : 0.45}
                />
              ))}
              {!on && (
                <g
                  role="button"
                  tabIndex={dim ? -1 : 0}
                  aria-label={t('sky.open', { subject: l(g.subject.name), n: g.stars.length })}
                  onClick={() => onSubject(g.subject.id)}
                  onKeyDown={(e) =>
                    (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), onSubject(g.subject.id))
                  }
                  onPointerEnter={() => setHot(g.subject.id)}
                  onPointerLeave={() => setHot(null)}
                >
                  <ellipse cx={g.center[0]} cy={g.center[1]} rx="88" ry="76" fill="transparent" />
                  {g.stars.map((s, i) => (
                    <polygon
                      key={s.book.id}
                      points={starPoints(s.at[0], s.at[1], 3.4 + (i % 3) * 1.3)}
                      fill={i % 4 ? 'var(--parchment)' : 'var(--saffron)'}
                    />
                  ))}
                  <text
                    x={g.center[0]}
                    y={g.center[1] + 92}
                    textAnchor="middle"
                    fill="var(--parchment)"
                    fontSize="17"
                    fontWeight="600"
                    lang={scriptOf(l(g.subject.name))}
                    style={{ fontFamily: 'var(--sans)' }}
                  >
                    {l(g.subject.name)}
                  </text>
                </g>
              )}
              {on &&
                g.stars.map((s, i) => (
                  <a
                    key={s.book.id}
                    href={`${import.meta.env.BASE_URL}book/${s.book.id}`}
                    aria-label={`${s.book.title}, ${s.book.author}`}
                    onClick={(e) => {
                      if (e.metaKey || e.ctrlKey) return;
                      e.preventDefault();
                      go(`/book/${s.book.id}`);
                    }}
                    onPointerEnter={() => hoverCard?.(s.book)}
                    onFocus={() => hoverCard?.(s.book)}
                  >
                    <circle cx={s.at[0]} cy={s.at[1]} r="11" fill="transparent" />
                    <polygon
                      points={starPoints(s.at[0], s.at[1], 4.2 + (i % 3))}
                      fill="var(--saffron)"
                      className="origin-center transition-transform [transform-box:fill-box] hover:scale-150"
                    />
                  </a>
                ))}
            </g>
          );
        })}
      </g>
    </svg>
  );
}
