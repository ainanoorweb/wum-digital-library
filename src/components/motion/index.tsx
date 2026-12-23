import { useEffect, useRef, type CSSProperties, type ElementType, type ReactNode } from 'react';
import { useSeen } from '@/hooks/useSeen';
import { loadGsap } from '@/lib/gsap';
import { seeded, starPoints } from '@/lib/kashi';
import { useMotionOk } from '@/lib/prefs';
import { isNastaliq } from '@/lib/text';

/** Heading that is written in, like a pen stroke crossing the page. */
export function InkReveal({
  as: Tag = 'h2',
  children,
  className = '',
  delay = 0,
  id,
}: {
  as?: ElementType;
  children: ReactNode;
  className?: string;
  delay?: number;
  id?: string;
}) {
  const [ref, seen] = useSeen<HTMLElement>();
  return (
    <Tag
      ref={ref}
      id={id}
      className={`ink-reveal ${seen ? 'seen' : ''} ${className}`}
      style={{ animationDelay: `${delay}s` }}
    >
      {children}
    </Tag>
  );
}

/** Paragraph whose words rise in one after another. Kept as whole words so screen readers and Nastaliq stay intact. */
export function SplitText({ text, className = '' }: { text: string; className?: string }) {
  const [ref, seen] = useSeen<HTMLParagraphElement>();
  return (
    <p ref={ref} className={`split ${seen ? 'seen' : ''} ${className}`}>
      {text.split(' ').map((w, i) => [
        <span key={i} style={{ '--i': i } as CSSProperties}>
          {w}
        </span>,
        ' ',
      ])}
    </p>
  );
}

/** A row of kashi tiles that assembles as it scrolls in and breaks apart as it leaves. */
export function TileDivider({ className = '' }: { className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const ok = useMotionOk();
  useEffect(() => {
    if (!ok || !ref.current) return;
    const root = ref.current;
    let revert: (() => void) | undefined;
    let live = true;
    void loadGsap().then(({ gsap }) => {
      if (!live) return;
      const ctx = gsap.context(() => {
        const r = seeded(17);
        const out = () => ({
          x: (r() - 0.5) * 160,
          y: (r() - 0.5) * 150,
          rotation: (r() - 0.5) * 240,
          scale: 0.3,
          opacity: 0,
        });
        const tl = gsap.timeline({
          scrollTrigger: { trigger: root, start: 'top bottom', end: 'bottom top', scrub: 0.6 },
          defaults: { transformOrigin: '50% 50%' },
        });
        root.querySelectorAll('g').forEach((g) => {
          tl.fromTo(
            g,
            out(),
            { x: 0, y: 0, rotation: 0, scale: 1, opacity: 1, duration: 0.3, ease: 'power2.out' },
            r() * 0.08,
          );
          tl.to(g, { ...out(), duration: 0.2, ease: 'power2.in' }, 0.76 + r() * 0.04);
        });
      }, root);
      revert = () => ctx.revert();
    });
    return () => {
      live = false;
      revert?.();
    };
  }, [ok]);
  const colors = ['var(--cobalt)', 'var(--turquoise)', 'var(--cobalt)', 'var(--terracotta)'];
  return (
    <div ref={ref} aria-hidden className={`overflow-hidden py-6 ${className}`}>
      <svg viewBox="0 0 1600 80" className="h-14 w-full md:h-20" preserveAspectRatio="xMidYMid slice">
        {Array.from({ length: 21 }, (_, i) => (
          <g key={i}>
            <polygon points={starPoints(i * 80, 40, 41)} fill={colors[i % 4]} />
            <polygon points={starPoints(i * 80, 40, 25, 0.765, 0)} fill="var(--parchment)" />
            <polygon points={starPoints(i * 80, 40, 11)} fill={colors[(i + 1) % 4]} />
          </g>
        ))}
      </svg>
    </div>
  );
}

/** Wraps a button or link and lets it lean towards the pointer. */
export function Magnetic({ children, className = '' }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const ok = useMotionOk();
  const move = (e: React.PointerEvent) => {
    if (!ok || e.pointerType !== 'mouse' || !ref.current) return;
    const b = ref.current.getBoundingClientRect();
    ref.current.style.transform = `translate(${(e.clientX - b.left - b.width / 2) * 0.22}px, ${(e.clientY - b.top - b.height / 2) * 0.3}px)`;
  };
  const leave = () => ref.current && (ref.current.style.transform = '');
  return (
    <span
      ref={ref}
      onPointerMove={move}
      onPointerLeave={leave}
      className={`inline-block transition-transform duration-500 ease-out ${className}`}
    >
      {children}
    </span>
  );
}
export function MagneticButton({
  className = 'btn',
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <Magnetic>
      <button type="button" className={className} {...props} />
    </Magnetic>
  );
}

/** Moves its content against the scroll by `speed` times its distance from the middle of the screen. */
export function ParallaxLayer({
  speed = 0.12,
  children,
  className = '',
}: {
  speed?: number;
  children: ReactNode;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const ok = useMotionOk();
  useEffect(() => {
    const el = ref.current;
    if (!ok || !el) return;
    let raf = 0;
    const update = () => {
      raf = 0;
      const b = el.parentElement!.getBoundingClientRect();
      if (b.bottom < -200 || b.top > innerHeight + 200) return;
      el.style.transform = `translate3d(0, ${((b.top + b.height / 2 - innerHeight / 2) * speed).toFixed(1)}px, 0)`;
    };
    const on = () => (raf ||= requestAnimationFrame(update));
    addEventListener('scroll', on, { passive: true });
    return () => {
      removeEventListener('scroll', on);
      cancelAnimationFrame(raf);
      el.style.transform = '';
    };
  }, [ok, speed]);
  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}

/** Counts up once when first seen. The true value is always what assistive technology reads. */
export function CountUp({ value, className = '' }: { value: number; className?: string }) {
  const [ref, seen] = useSeen<HTMLSpanElement>();
  const num = useRef<HTMLSpanElement>(null);
  const ok = useMotionOk();
  useEffect(() => {
    if (!seen || !ok || !num.current) return;
    const start = performance.now();
    let raf = requestAnimationFrame(function step(now) {
      const p = Math.min(1, (now - start) / 1400);
      if (num.current) num.current.textContent = String(Math.round(value * (1 - (1 - p) ** 4)));
      if (p < 1) raf = requestAnimationFrame(step);
    });
    return () => cancelAnimationFrame(raf);
  }, [seen, ok, value]);
  return (
    <span ref={ref} className={`font-mono tabular-nums ${className}`}>
      <span className="sr-only">{value}</span>
      <span aria-hidden ref={num}>
        {value}
      </span>
    </span>
  );
}

/** Renders its children only when they are about to be scrolled into view. */
export function WhenNear({ children, minHeight }: { children: ReactNode; minHeight: string }) {
  const [ref, seen] = useSeen<HTMLDivElement>('600px 0px 600px 0px');
  return (
    <div ref={ref} style={{ minHeight: seen ? undefined : minHeight }}>
      {seen && children}
    </div>
  );
}
export const scriptOf = (s: string) => (isNastaliq(s) ? 'ur' : 'en');
