import { useEffect, useMemo, useState } from 'react';
import type { Campus } from '@/data/types';
import { useT } from '@/i18n';
import { starPoints } from '@/lib/kashi';
import { PLAN, locateShelf, pathToShelf, plan, shelves } from '@/lib/shelves';

/** Floor plan of one library. With a call number, the shelf lights up and the walking path is drawn to it. */
export function ShelfMap({
  callNumber,
  campus,
  level: startLevel = 0,
}: {
  callNumber?: string;
  campus: Campus;
  level?: 0 | 1;
}) {
  const { t } = useT();
  const found = useMemo(() => (callNumber ? locateShelf(callNumber, campus) : null), [callNumber, campus]);
  const [level, setLevel] = useState<0 | 1>(found?.level ?? startLevel);
  useEffect(() => setLevel(found?.level ?? startLevel), [found, startLevel]);
  const p = plan[campus];
  const here = found?.level === level ? found : null;
  const path = here
    ? pathToShelf(here)
        .map((q) => `${q.x},${q.y}`)
        .join(' ')
    : '';
  const cat = (n: number) => t(`ddc.${Math.floor(n / 100)}`);
  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p aria-live="polite" className="font-semibold">
          {found
            ? t('shelf.found', {
                shelf: found.id,
                floor: t(`floor.${found.level}`),
                campus: t(`campus.${campus}`),
              })
            : callNumber
              ? t('shelf.none')
              : t('shelf.browse')}
        </p>
        <div className="flex gap-2">
          {([0, 1] as const).map((n) => (
            <button
              key={n}
              type="button"
              className="chip"
              aria-pressed={level === n}
              onClick={() => setLevel(n)}
            >
              {t(`floor.${n}`)}
            </button>
          ))}
        </div>
      </div>
      <div className="scroll-x mt-4">
        <svg
          viewBox={`0 0 ${PLAN.w} ${PLAN.h + 8}`}
          role="img"
          aria-label={t('shelf.alt', { campus: t(`campus.${campus}`), floor: t(`floor.${level}`) })}
          className="h-auto w-full min-w-[34rem]"
          style={{ fontFamily: 'var(--sans)', direction: 'ltr' }}
        >
          <rect
            x="16"
            y="28"
            width="608"
            height="364"
            fill="var(--surface)"
            stroke="currentColor"
            strokeWidth="3"
          />
          <rect
            x={p.reading.x}
            y={p.reading.y}
            width={p.reading.w}
            height={p.reading.h}
            fill="var(--sunken)"
          />
          <text
            x={p.reading.x + p.reading.w / 2}
            y={p.reading.y + 24}
            textAnchor="middle"
            fontSize="13"
            fill="currentColor"
          >
            {t(level === 0 ? 'shelf.reading' : 'shelf.cabins')}
          </text>
          {Array.from({ length: 8 }, (_, i) => (
            <rect
              key={i}
              x={p.reading.x + 16 + (i % 2) * 46}
              y={p.reading.y + 46 + Math.floor(i / 2) * 54}
              width="34"
              height="34"
              rx={level === 0 ? 17 : 2}
              fill="none"
              stroke="currentColor"
              opacity=".55"
            />
          ))}
          {/* Door on the ground floor, stairs on both. */}
          {level === 0 && <path d={`M${p.entrance.x - 24} 392h48`} stroke="var(--surface)" strokeWidth="7" />}
          {level === 0 && (
            <text
              x={p.entrance.x}
              y="378"
              textAnchor="middle"
              fontSize="13"
              fontWeight="600"
              fill="currentColor"
            >
              {t('shelf.entrance')}
            </text>
          )}
          <g stroke="currentColor" opacity=".7">
            {Array.from({ length: 6 }, (_, i) => (
              <path key={i} d={`M${p.stairs.x - 28 + i * 11} 34v22`} />
            ))}
          </g>
          <text
            x={p.stairs.x + (campus === 'katchery' ? 36 : -36)}
            y="50"
            textAnchor={campus === 'katchery' ? 'start' : 'end'}
            fontSize="13"
            fill="currentColor"
          >
            {t('shelf.stairs')}
          </text>
          {shelves
            .filter((s) => s.campus === campus && s.level === level)
            .map((s) => {
              const on = here?.id === s.id;
              return (
                <g key={s.id}>
                  <title>{`${s.id}: ${s.from}-${s.to}, ${cat(s.from)}`}</title>
                  {on && (
                    <rect
                      x={s.x - 6}
                      y={s.y - 6}
                      width={s.w + 12}
                      height={s.h + 12}
                      rx="4"
                      fill="var(--saffron)"
                      className="animate-[shelf-pulse_1.4s_ease-in-out_infinite]"
                    />
                  )}
                  <rect
                    x={s.x}
                    y={s.y}
                    width={s.w}
                    height={s.h}
                    rx="2"
                    fill={on ? 'var(--terracotta)' : 'var(--cobalt)'}
                  />
                  {Array.from({ length: 5 }, (_, i) => (
                    <path
                      key={i}
                      d={`M${s.x + 4} ${s.y + 40 + i * 13}h${s.w - 8}`}
                      stroke="#fff"
                      opacity=".35"
                    />
                  ))}
                  <text
                    x={s.x + s.w / 2}
                    y={s.y + 16}
                    textAnchor="middle"
                    fontSize="13"
                    fontWeight="700"
                    fill={on ? '#000' : '#fff'}
                  >
                    {s.id}
                  </text>
                  <text
                    x={s.x + s.w / 2}
                    y={s.y + 31}
                    textAnchor="middle"
                    fontSize="11"
                    fill={on ? '#000' : '#fff'}
                    style={{ fontFamily: 'var(--font-mono)' }}
                  >
                    {String(s.from).padStart(3, '0')}
                  </text>
                </g>
              );
            })}
          {here && (
            <g key={here.id}>
              <polyline
                points={path}
                pathLength="1"
                fill="none"
                stroke="var(--clay)"
                strokeWidth="5"
                strokeLinejoin="round"
                strokeLinecap="round"
                strokeDasharray="1"
                className="animate-[walk_1.6s_ease-in-out_both]"
              />
              <polygon
                points={starPoints(
                  pathToShelf(here)[0].x,
                  pathToShelf(here)[0].y - (level === 0 ? 4 : 0),
                  10,
                )}
                fill="var(--saffron)"
                stroke="var(--ink)"
              />
            </g>
          )}
        </svg>
      </div>
      {found && level !== found.level && (
        <p className="mt-2 text-clay">{t('shelf.otherFloor', { floor: t(`floor.${found.level}`) })}</p>
      )}
      <p className="mt-3 text-sm text-muted">{t('shelf.sample')}</p>
    </div>
  );
}
