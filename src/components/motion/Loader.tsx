import { useEffect, useState, type CSSProperties } from 'react';
import { starPoints } from '@/lib/kashi';
import { motionOk } from '@/lib/prefs';
import { useT } from '@/i18n';

const KEY = 'wum-loader-seen';
const shouldShow = () => {
  try {
    return motionOk() && !sessionStorage.getItem(KEY);
  } catch {
    return false;
  }
};
/** Opening loader: under 1.8 s, once per session, dismissed by any key, tap or scroll. */
export function Loader() {
  const { t } = useT();
  const [show, setShow] = useState(shouldShow);
  useEffect(() => {
    if (!show) return;
    const done = () => {
      sessionStorage.setItem(KEY, '1');
      setShow(false);
    };
    const timer = setTimeout(done, 1700);
    const events = ['keydown', 'pointerdown', 'wheel', 'touchmove'] as const;
    events.forEach((e) => addEventListener(e, done, { passive: true, once: true }));
    return () => {
      clearTimeout(timer);
      events.forEach((e) => removeEventListener(e, done));
    };
  }, [show]);
  if (!show) return null;
  const fills = ['#2346A8', '#36B5A8', '#F6F0E3', '#C65A3A', '#E9A93B'];
  const cells = Array.from({ length: 25 }, (_, i) => ({ x: (i % 5) - 2, y: Math.floor(i / 5) - 2 }));
  return (
    <div className="loader on-ink" aria-hidden>
      <svg viewBox="-250 -250 500 500" className="w-[min(70vw,24rem)] overflow-visible">
        {cells.map(({ x, y }, i) => {
          const ring = Math.max(Math.abs(x), Math.abs(y));
          return (
            <polygon
              key={i}
              points={starPoints(x * 82, y * 82, ring === 0 ? 44 : 42)}
              fill={fills[(ring * 2 + Math.abs(x + y)) % 5]}
              style={{ '--i': ring * 6 + (i % 5), '--dx': x || 0.2, '--dy': y || -0.2 } as CSSProperties}
            />
          );
        })}
      </svg>
      <span className="absolute bottom-8 text-sm text-muted">{t('loader.skip')}</span>
    </div>
  );
}
