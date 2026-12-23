import { useEffect, useId, useRef, type ReactNode } from 'react';
import { Star as StarIcon, X } from 'lucide-react';
import { useT } from '@/i18n';
import { starPoints } from '@/lib/kashi';
import { textAttrs } from '@/lib/text';
import glyphs from './glyphs.json';

export function KashiStar({
  className = 'size-6',
  colors = ['var(--cobalt)', 'var(--turquoise)', 'var(--parchment)', 'var(--terracotta)'],
}: {
  className?: string;
  colors?: string[];
}) {
  return (
    <svg viewBox="0 0 100 100" className={className} aria-hidden>
      {colors.map((c, i) => (
        <polygon key={i} points={starPoints(50, 50, 50 - i * 12.5, 0.765, i % 2 ? 0 : 22.5)} fill={c} />
      ))}
    </svg>
  );
}
/** Nastaliq words as outlines: no font download, identical everywhere. */
export function Glyph({ word, className }: { word: keyof typeof glyphs; className?: string }) {
  return (
    <svg viewBox={glyphs[word].viewBox} className={className} fill="currentColor" aria-hidden>
      <path d={glyphs[word].d} />
    </svg>
  );
}
/** A title or name in its own language and direction, whatever the interface language. */
export function T({ children, className }: { children: string; className?: string }) {
  const { lang, dir } = textAttrs(children);
  return (
    <bdi lang={lang} dir={dir} className={className}>
      {children}
    </bdi>
  );
}
export function Modal({
  open,
  onClose,
  title,
  children,
  className = 'w-[min(94vw,44rem)]',
  hideTitle,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  className?: string;
  hideTitle?: boolean;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const id = useId();
  const { t } = useT();
  useEffect(() => {
    const d = ref.current;
    if (open && !d?.open) d?.showModal();
    if (!open && d?.open) d.close();
  }, [open]);
  if (!open) return null;
  return (
    // Clicking the backdrop is a pointer shortcut; Escape and the close button do the same by keyboard.
    // eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-noninteractive-element-interactions
    <dialog
      ref={ref}
      aria-labelledby={id}
      data-lenis-prevent
      onClose={onClose}
      onClick={(e) => e.target === ref.current && onClose()}
      className={`m-auto max-h-[90dvh] overflow-y-auto rounded-md border bg-bg p-0 ${className}`}
    >
      <div className="p-5 md:p-7">
        <div className={`flex items-start justify-between gap-4 ${hideTitle ? 'sr-only' : 'mb-5'}`}>
          <h2 id={id} className="text-2xl!">
            {title}
          </h2>
          <button
            type="button"
            className="icon-btn -me-2 -mt-2"
            onClick={onClose}
            aria-label={t('common.close')}
          >
            <X aria-hidden />
          </button>
        </div>
        {children}
      </div>
    </dialog>
  );
}
export function Tabs<K extends string>({
  tabs,
  value,
  onChange,
  label,
}: {
  tabs: { id: K; label: string; count?: number }[];
  value: K;
  onChange: (k: K) => void;
  label: string;
}) {
  const refs = useRef<Record<string, HTMLButtonElement | null>>({});
  const bar = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const place = () => {
      const el = refs.current[value];
      if (el && bar.current)
        Object.assign(bar.current.style, {
          width: `${el.offsetWidth}px`,
          transform: `translateX(${el.offsetLeft}px)`,
        });
    };
    place();
    const ro = new ResizeObserver(place);
    if (refs.current[value]) ro.observe(refs.current[value]!);
    return () => ro.disconnect();
  }, [value, tabs]);
  const key = (e: React.KeyboardEvent) => {
    const i = tabs.findIndex((x) => x.id === value);
    const rtl = document.documentElement.dir === 'rtl' ? -1 : 1;
    const step = e.key === 'ArrowRight' ? rtl : e.key === 'ArrowLeft' ? -rtl : 0;
    if (!step) return;
    e.preventDefault();
    const next = tabs[(i + step + tabs.length) % tabs.length].id;
    onChange(next);
    refs.current[next]?.focus();
  };
  return (
    <div className="scroll-x border-b">
      <div
        role="tablist"
        tabIndex={-1}
        aria-label={label}
        onKeyDown={key}
        className="relative flex w-max gap-1"
      >
        {tabs.map((x) => (
          <button
            key={x.id}
            ref={(el) => void (refs.current[x.id] = el)}
            role="tab"
            type="button"
            id={`tab-${x.id}`}
            aria-selected={value === x.id}
            aria-controls={`panel-${x.id}`}
            tabIndex={value === x.id ? 0 : -1}
            onClick={() => onChange(x.id)}
            className={`min-h-12 px-4 font-semibold ${value === x.id ? '' : 'text-muted'}`}
          >
            {x.label}
            {x.count ? (
              <span className="ms-2 rounded-sm bg-terracotta px-1.5 font-mono text-xs text-black">
                {x.count}
              </span>
            ) : null}
          </button>
        ))}
        <span ref={bar} className="absolute bottom-0 left-0 h-[3px] bg-link transition-all duration-300" />
      </div>
    </div>
  );
}
export function TabPanel({ id, children }: { id: string; children: ReactNode }) {
  return (
    <div
      role="tabpanel"
      id={`panel-${id}`}
      aria-labelledby={`tab-${id}`}
      tabIndex={0}
      className="py-8 outline-offset-8"
    >
      {children}
    </div>
  );
}
export function Empty({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="flex flex-col items-center gap-3 rounded-md border border-dashed px-6 py-12 text-center">
      <KashiStar className="size-12 opacity-70" />
      <p className="font-display text-xl">{title}</p>
      {children && <div className="prose-w text-muted">{children}</div>}
    </div>
  );
}
export function Loading({ className = 'h-40' }: { className?: string }) {
  const { t } = useT();
  return (
    <div role="status" className={`skeleton ${className}`}>
      <span className="sr-only">{t('common.loading')}</span>
    </div>
  );
}
export function Failed() {
  const { t } = useT();
  return (
    <Empty title={t('common.failed')}>
      <p>{t('common.failedHint')}</p>
      <button type="button" className="btn mt-4" onClick={() => location.reload()}>
        {t('common.reload')}
      </button>
    </Empty>
  );
}
export function Rating({ value, className = '' }: { value: number; className?: string }) {
  const { t } = useT();
  return (
    <span
      role="img"
      aria-label={t('common.ratingOf', { value })}
      className={`inline-flex gap-0.5 ${className}`}
      dir="ltr"
    >
      {[1, 2, 3, 4, 5].map((n) => (
        <StarIcon
          key={n}
          aria-hidden
          className={`size-4 ${n <= Math.round(value) ? 'fill-saffron stroke-saffron' : 'stroke-muted'}`}
        />
      ))}
    </span>
  );
}
export function Field({
  label,
  children,
  hint,
  error,
}: {
  label: string;
  children: (p: { id: string; 'aria-describedby'?: string; 'aria-invalid'?: boolean }) => ReactNode;
  hint?: string;
  error?: string;
}) {
  const id = useId();
  const note = error ?? hint;
  return (
    <div>
      <label className="label" htmlFor={id}>
        {label}
      </label>
      {children({
        id,
        'aria-describedby': note ? `${id}-n` : undefined,
        'aria-invalid': error ? true : undefined,
      })}
      {note && (
        <p
          id={`${id}-n`}
          role={error ? 'alert' : undefined}
          className={`mt-1 text-sm ${error ? 'font-semibold text-clay' : 'text-muted'}`}
        >
          {note}
        </p>
      )}
    </div>
  );
}
/** Says plainly that what follows is invented for the preview. */
export function SampleNote({ children, className = '' }: { children?: ReactNode; className?: string }) {
  const { t } = useT();
  return (
    <p className={`border-s-4 border-saffron ps-3 text-sm text-muted ${className}`}>
      {children ?? t('common.sample')}
    </p>
  );
}
export const Status = ({
  tone,
  children,
}: {
  tone: 'ok' | 'clay' | 'gold' | 'muted';
  children: ReactNode;
}) => (
  <span
    className={`tag ${{ ok: 'text-ok', clay: 'text-clay', gold: 'text-gold', muted: 'text-muted' }[tone]}`}
  >
    {children}
  </span>
);
