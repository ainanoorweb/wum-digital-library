import { useEffect, useRef, useState } from 'react';
import { useT } from '@/i18n';
import { seeded, starPoints } from '@/lib/kashi';

const W = 2400;
/** Placeholder for the 360 tour: an original drawn panorama that wraps around. Drag it or use the arrow keys. */
export function Tour() {
  const { t } = useT();
  const [x, setX] = useState(0);
  const drag = useRef<{ start: number; from: number } | null>(null);
  const box = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);
  useEffect(() => {
    const ro = new ResizeObserver(([e]) => setScale(e.contentRect.height / 600));
    if (box.current) ro.observe(box.current);
    return () => ro.disconnect();
  }, []);
  const r = seeded(9);
  const room = (
    <g>
      <rect width={W} height="600" fill="#ece4d2" />
      <rect y="430" width={W} height="170" fill="#a9684a" />
      {Array.from({ length: 24 }, (_, i) => (
        <polygon key={i} points={starPoints(i * 100 + 50, 515, 50)} fill="#97391c" opacity=".5" />
      ))}
      {Array.from({ length: 4 }, (_, i) => (
        <g key={i} transform={`translate(${60 + i * 600} 90)`}>
          <rect width="330" height="350" fill="#4a2c20" />
          {Array.from({ length: 4 }, (_, row) =>
            Array.from({ length: 15 }, (_, k) => {
              const h = 48 + r() * 24;
              return (
                <rect
                  key={`${row}-${k}`}
                  x={10 + k * 21}
                  y={84 * (row + 1) - h}
                  width={14 + r() * 5}
                  height={h}
                  fill={
                    ['#2346A8', '#36B5A8', '#C65A3A', '#E9A93B', '#A8436A', '#F6F0E3'][Math.floor(r() * 6)]
                  }
                />
              );
            }),
          )}
        </g>
      ))}
      {Array.from({ length: 4 }, (_, i) => (
        <g key={i} transform={`translate(${430 + i * 600} 80)`}>
          <path d="M0 260V90Q0 20 85 0Q170 20 170 90V260Z" fill="#8fd4cc" stroke="#2346A8" strokeWidth="10" />
          <polygon points={starPoints(85, 120, 46)} fill="none" stroke="#2346A8" strokeWidth="5" />
          <rect x="-10" y="370" width="190" height="16" fill="#4a2c20" />
          <path d="M10 386v90M160 386v90" stroke="#4a2c20" strokeWidth="12" />
          <path d="M60 370v-26h70v26Z" fill="#F6F0E3" stroke="#14162B" />
        </g>
      ))}
    </g>
  );
  const wrap = (v: number) => ((v % W) + W) % W;
  return (
    <div>
      <div
        ref={box}
        role="slider"
        tabIndex={0}
        aria-label={t('tour.label')}
        aria-valuemin={0}
        aria-valuemax={359}
        aria-valuenow={Math.round((wrap(x) / W) * 360) % 360}
        aria-valuetext={t('tour.degrees', { n: Math.round((wrap(x) / W) * 360) % 360 })}
        onKeyDown={(e) => {
          const d = e.key === 'ArrowRight' ? 80 : e.key === 'ArrowLeft' ? -80 : 0;
          if (d) {
            e.preventDefault();
            setX(x + d);
          }
        }}
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          drag.current = { start: e.clientX, from: x };
        }}
        onPointerMove={(e) =>
          drag.current && setX(drag.current.from - (e.clientX - drag.current.start) / scale)
        }
        onPointerUp={() => (drag.current = null)}
        onPointerCancel={() => (drag.current = null)}
        className="h-80 cursor-grab touch-pan-y overflow-hidden rounded-md border active:cursor-grabbing md:h-[28rem]"
        dir="ltr"
      >
        <svg
          width={W * 2 * scale}
          height={600 * scale}
          viewBox={`0 0 ${W * 2} 600`}
          aria-hidden
          style={{ transform: `translateX(${-wrap(x) * scale}px)`, maxWidth: 'none' }}
        >
          {room}
          <g transform={`translate(${W} 0)`}>{room}</g>
        </svg>
      </div>
      <p className="mt-2 text-sm text-muted">{t('tour.note')}</p>
    </div>
  );
}
