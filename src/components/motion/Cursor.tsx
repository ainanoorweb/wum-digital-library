import { useEffect, useRef } from 'react';
import { starPoints } from '@/lib/kashi';
import { useMotionOk } from '@/lib/prefs';

const SIZE = 132;
const ZOOM = 1.7;
/**
 * A kashi star trails the pointer. Over an element marked data-lens (book covers) it opens into a reading lens that
 * magnifies a live copy of the cover. The system cursor is never hidden.
 */
export function Cursor() {
  const ok = useMotionOk();
  const star = useRef<HTMLDivElement>(null);
  const lens = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!ok || !matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    let x = -100,
      y = -100,
      sx = x,
      sy = y,
      raf = 0;
    let target: HTMLElement | null = null;
    let copy: HTMLElement | null = null;
    const close = () => {
      target = null;
      copy?.remove();
      copy = null;
      lens.current?.style.setProperty('opacity', '0');
    };
    const frame = () => {
      sx += (x - sx) * 0.18;
      sy += (y - sy) * 0.18;
      if (star.current)
        star.current.style.transform = `translate(${sx + 10}px, ${sy + 12}px) rotate(${(sx + sy) * 0.6}deg)`;
      if (target && copy && lens.current) {
        if (!target.isConnected) close();
        else {
          const b = target.getBoundingClientRect();
          lens.current.style.transform = `translate(${x - SIZE / 2}px, ${y - SIZE / 2}px)`;
          copy.style.transform = `translate(${SIZE / 2 - (x - b.left) * ZOOM}px, ${SIZE / 2 - (y - b.top) * ZOOM}px) scale(${ZOOM})`;
        }
      }
      raf = Math.abs(x - sx) + Math.abs(y - sy) > 0.3 || target ? requestAnimationFrame(frame) : 0;
    };
    const move = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      x = e.clientX;
      y = e.clientY;
      const next = (e.target as Element).closest?.<HTMLElement>('[data-lens]') ?? null;
      if (next !== target) {
        close();
        if (next && lens.current) {
          target = next;
          copy = next.cloneNode(true) as HTMLElement;
          copy.removeAttribute('data-lens');
          Object.assign(copy.style, {
            position: 'absolute',
            left: '0',
            top: '0',
            margin: '0',
            width: `${next.offsetWidth}px`,
            height: `${next.offsetHeight}px`,
            transformOrigin: '0 0',
          });
          lens.current.append(copy);
          lens.current.style.opacity = '1';
        }
      }
      raf ||= requestAnimationFrame(frame);
    };
    addEventListener('pointermove', move, { passive: true });
    return () => {
      removeEventListener('pointermove', move);
      cancelAnimationFrame(raf);
      close();
    };
  }, [ok]);
  if (!ok) return null;
  return (
    <div
      aria-hidden
      inert=""
      className="pointer-events-none fixed inset-0 z-[120] hidden overflow-hidden [@media(hover:hover)_and_(pointer:fine)]:block"
      dir="ltr"
    >
      <div ref={star} className="absolute left-0 top-0" style={{ transform: 'translate(-100px, -100px)' }}>
        <svg viewBox="0 0 20 20" width="16" height="16">
          <polygon points={starPoints(10, 10, 9.5)} fill="var(--saffron)" />
        </svg>
      </div>
      <div
        ref={lens}
        className="absolute left-0 top-0 overflow-hidden rounded-full border-[5px] border-saffron opacity-0 shadow-xl transition-opacity duration-200"
        style={{ width: SIZE, height: SIZE }}
      />
    </div>
  );
}
