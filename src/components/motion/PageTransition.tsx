import { AnimatePresence, LazyMotion, domAnimation } from 'motion/react';
import * as m from 'motion/react-m';
import { useContext, useRef, type ReactNode } from 'react';
import { UNSAFE_LocationContext as LocationContext } from 'react-router-dom';
import { useLang } from '@/i18n';
import { useMotionOk } from '@/lib/prefs';

/**
 * The page on its way out stays mounted for the animation. It must go on seeing its own address: given the new one,
 * a redirect inside it would run a second time.
 */
function HoldLocation({ children }: { children: ReactNode }) {
  const now = useContext(LocationContext);
  const held = useRef(now);
  if (now.location.pathname === held.current.location.pathname) held.current = now;
  return <LocationContext.Provider value={held.current}>{children}</LocationContext.Provider>;
}

/** An ink page turns across the screen on the way out and lifts away on the way in. */
export function PageTransition({
  id,
  children,
  onSwap,
}: {
  id: string;
  children: ReactNode;
  onSwap: () => void;
}) {
  const ok = useMotionOk();
  const rtl = useLang() === 'ur';
  if (!ok) return <div key={id}>{children}</div>;
  const side = (from: number, lean: number) => {
    // A sheet whose leading edge leans like a page being turned; mirrored for right-to-left reading.
    const pts = [
      [from, 0],
      [130, 0],
      [130, 100],
      [from + lean, 100],
    ];
    return `polygon(${pts.map(([x, y]) => `${rtl ? 100 - x : x}% ${y}%`).join(', ')})`;
  };
  const gone = (lean: number) => {
    const pts = [
      [-30, 0],
      [-29, 0],
      [-29 - lean, 100],
      [-30 - lean, 100],
    ];
    return `polygon(${pts.map(([x, y]) => `${rtl ? 100 - x : x}% ${y}%`).join(', ')})`;
  };
  return (
    <LazyMotion features={domAnimation}>
      <AnimatePresence mode="wait" initial={false} onExitComplete={onSwap}>
        <m.div key={id} exit={{ opacity: 1, transition: { duration: 0.36 } }}>
          <HoldLocation>{children}</HoldLocation>
          <m.div
            aria-hidden
            className="pointer-events-none fixed inset-0 z-[90] bg-ink"
            initial={{ clipPath: side(-30, 10) }}
            animate={{ clipPath: gone(0), transition: { duration: 0.42, ease: [0.4, 0, 0.2, 1] } }}
            exit={{
              clipPath: [side(100, 24), side(-30, 10)],
              transition: { duration: 0.34, ease: [0.5, 0, 0.7, 0.3] },
            }}
          />
        </m.div>
      </AnimatePresence>
    </LazyMotion>
  );
}
