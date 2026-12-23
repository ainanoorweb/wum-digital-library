import { ExternalLink, Send, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { KashiStar, T } from '@/components/ui';
import { toast } from '@/components/ui/toast';
import { useLang, useT } from '@/i18n';
import { textAttrs } from '@/lib/text';
import { rehnuma, type Reply } from '@/services/rehnuma';

export const plain = (s: string) => s.replaceAll('*', '');
/** Renders the *italic* part of a citation. */
export const CitationText = ({ text }: { text: string }) => (
  <>{text.split('*').map((s, i) => (i % 2 ? <i key={i}>{s}</i> : s))}</>
);

type Line = { from: 'me'; text: string } | { from: 'rehnuma'; reply: Reply };
export default function RehnumaPanel({ onClose }: { onClose: () => void }) {
  const { t } = useT();
  const lang = useLang();
  const [lines, setLines] = useState<Line[]>([]);
  const [q, setQ] = useState('');
  const end = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  useEffect(() => void input.current?.focus(), []);
  // `void` matters: newer browsers return a promise here, which React would take for a clean-up function.
  useEffect(() => void end.current?.scrollIntoView({ block: 'nearest' }), [lines]);
  const ask = async (text: string) => {
    if (!text.trim()) return;
    setQ('');
    setLines((l) => [...l, { from: 'me', text }]);
    const reply = await rehnuma.ask(text, lang).catch(() => ({ text: t('common.failed') }));
    setLines((l) => [...l, { from: 'rehnuma', reply }]);
  };
  const copy = async (text: string) => {
    await navigator.clipboard.writeText(plain(text));
    toast(t('common.copied'));
  };
  return (
    // Escape anywhere inside closes the panel, as people expect of a chat window.
    // eslint-disable-next-line jsx-a11y/no-noninteractive-element-interactions
    <section
      aria-label={t('rehnuma.name')}
      data-lenis-prevent
      onKeyDown={(e) => e.key === 'Escape' && onClose()}
      className="fixed inset-x-3 bottom-3 z-[80] flex h-[min(40rem,82dvh)] flex-col overflow-hidden rounded-md border bg-bg shadow-2xl sm:inset-x-auto sm:end-5 sm:bottom-5 sm:w-[26rem]"
    >
      <div className="on-ink flex items-center gap-3 p-4">
        <KashiStar className="size-9" />
        <div>
          <h2 className="text-xl!">{t('rehnuma.name')}</h2>
          <p className="text-sm text-muted">{t('rehnuma.tag')}</p>
        </div>
        <button type="button" className="icon-btn ms-auto" onClick={onClose} aria-label={t('common.close')}>
          <X aria-hidden />
        </button>
      </div>
      <div
        role="log"
        aria-live="polite"
        tabIndex={0}
        aria-label={t('rehnuma.name')}
        className="flex grow flex-col gap-3 overflow-y-auto p-4"
      >
        <p>{t('rehnuma.intro')}</p>
        {lines.map((l, i) =>
          l.from === 'me' ? (
            <p
              key={i}
              className="max-w-[85%] self-end rounded-md bg-cobalt px-3 py-2 text-white"
              {...textAttrs(l.text)}
            >
              {l.text}
            </p>
          ) : (
            <div key={i} className="card max-w-[95%] space-y-3 self-start p-3">
              <p {...textAttrs(l.reply.text)}>{l.reply.text}</p>
              {l.reply.keywords && (
                <ul className="flex flex-wrap gap-2" aria-label={t('rehnuma.keywords')}>
                  {l.reply.keywords.map((k) => (
                    <li key={k}>
                      <Link className="chip" to={`/search?q=${encodeURIComponent(k)}`} lang="en">
                        {k}
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
              {l.reply.resources && (
                <ul aria-label={t('nav.eresources')}>
                  {l.reply.resources.map((r) => (
                    <li key={r.id} className="flex flex-wrap items-center gap-x-2">
                      <a
                        href={r.url}
                        target="_blank"
                        rel="noreferrer"
                        className="link inline-flex items-center gap-1 py-1 font-semibold"
                        lang="en"
                      >
                        {r.name}
                        <ExternalLink aria-hidden className="size-3.5" />
                      </a>
                      <span className="text-sm text-muted">{t(`access.${r.access}`)}</span>
                    </li>
                  ))}
                </ul>
              )}
              {!l.reply.citations &&
                l.reply.books?.map((b) => (
                  <Link key={b.id} to={`/book/${b.id}`} className="link block">
                    <T>{b.title}</T>
                  </Link>
                ))}
              {l.reply.citations?.map((c) => (
                <div key={c.style} lang="en" dir="ltr" className="border-t pt-2">
                  <p className="flex items-center justify-between text-sm font-semibold">
                    {t(`cite.${c.style}`)}
                    <button type="button" className="btn btn-ghost btn-sm" onClick={() => copy(c.text)}>
                      {t('common.copy')}
                    </button>
                  </p>
                  <p className="mt-1 text-sm">
                    <CitationText text={c.text} />
                  </p>
                </div>
              ))}
              {l.reply.link && (
                <Link to={l.reply.link.to} className="link inline-block">
                  {t(`rehnuma.to.${l.reply.link.label}`)}
                </Link>
              )}
            </div>
          ),
        )}
        {!lines.length && (
          <ul className="mt-auto flex flex-col items-start gap-2">
            {[1, 2, 3].map((n) => (
              <li key={n}>
                <button type="button" className="chip text-start" onClick={() => ask(t(`rehnuma.try${n}`))}>
                  {t(`rehnuma.try${n}`)}
                </button>
              </li>
            ))}
          </ul>
        )}
        <div ref={end} />
      </div>
      <form
        className="flex gap-2 border-t p-3"
        onSubmit={(e) => {
          e.preventDefault();
          void ask(q);
        }}
      >
        <input
          ref={input}
          className="field"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          aria-label={t('rehnuma.ask')}
          placeholder={t('rehnuma.ask')}
          dir="auto"
        />
        <button className="btn px-3" aria-label={t('common.send')}>
          <Send aria-hidden className="flip-rtl size-5" />
        </button>
      </form>
    </section>
  );
}
