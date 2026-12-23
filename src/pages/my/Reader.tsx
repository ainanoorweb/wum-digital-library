import { Bookmark, Download, Highlighter, Minus, Plus, Square, Volume2 } from 'lucide-react';
import { Suspense, lazy, useEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useUser } from '@/components/layout/MyShell';
import { Failed, Loading, SampleNote, T } from '@/components/ui';
import { toast } from '@/components/ui/toast';
import { useMeta } from '@/hooks/useMeta';
import { useService } from '@/hooks/useService';
import { useSpeech } from '@/hooks/useSpeech';
import { useT } from '@/i18n';
import { usePrefs } from '@/lib/prefs';
import { textAttrs } from '@/lib/text';
import { getBook, getPastPapers, getTheses } from '@/services/catalogue';
import { logReading } from '@/services/community';
import type { Highlight } from '@/services/db';
import {
  addHighlight,
  getReading,
  getText,
  isOffline,
  removeHighlight,
  setChapter,
  setNote,
  toggleBookmark,
  toggleOffline,
} from '@/services/reading';
import { NotFound } from '../Info';

const PdfReader = lazy(() => import('@/features/PdfReader'));
const themes = {
  paper: ['#FCF9F1', '#14162B'],
  sepia: ['#EFDFC0', '#3B2814'],
  night: ['#0F1122', '#D8D3C6'],
} as const;
const marks = {
  saffron: 'rgb(233 169 59 / .5)',
  turquoise: 'rgb(54 181 168 / .42)',
  rosewood: 'rgb(200 90 135 / .42)',
} as const;
type Selected = { paragraph: number; start: number; end: number; text: string };

export default function Reader() {
  const { id = '' } = useParams();
  const { t } = useT();
  const { data, error } = useService(async () => {
    if (id.startsWith('t')) {
      const x = (await getTheses()).find((y) => y.id === id && y.fullText);
      return x ? { title: x.title, pdf: 'thesis.pdf', back: `/her-research?item=${id}` } : null;
    }
    if (id.startsWith('pp')) {
      const x = (await getPastPapers()).find((y) => y.id === id);
      return x
        ? { title: `${x.code} ${x.course}, ${x.year}`, pdf: 'past-paper.pdf', back: '/my/papers' }
        : null;
    }
    const b = await getBook(id);
    return b?.textId ? { title: b.title, textId: b.textId, back: `/book/${id}` } : null;
  }, [id]);
  useMeta(data ? t('reader.titleFor', { title: data.title }) : t('book.read'));
  if (error)
    return (
      <div className="wrap py-16">
        <Failed />
      </div>
    );
  if (data === undefined)
    return (
      <div className="wrap py-16">
        <Loading className="h-[70vh]" />
      </div>
    );
  if (data === null) return <NotFound />;
  if (data.pdf)
    return (
      <div className="wrap py-8">
        <Link to={data.back} className="link">
          {t('reader.back')}
        </Link>
        <h1 className="mt-3 text-3xl!">
          <T>{data.title}</T>
        </h1>
        <SampleNote className="mt-3 mb-4">{t('reader.pdfSample')}</SampleNote>
        <Suspense fallback={<Loading className="h-[70vh]" />}>
          <PdfReader file={`${import.meta.env.BASE_URL}samples/${data.pdf}`} title={data.title} />
        </Suspense>
      </div>
    );
  return <TextReader key={id} bookId={id} textId={data.textId!} title={data.title} back={data.back} />;
}

function TextReader({
  bookId,
  textId,
  title,
  back,
}: {
  bookId: string;
  textId: string;
  title: string;
  back: string;
}) {
  const { t } = useT();
  const user = useUser();
  const dark = usePrefs((p) => p.theme === 'dark');
  const { data: text, error } = useService(() => getText(textId), [textId]);
  const { data: state } = useService(() => getReading(user.id, bookId), [user.id, bookId]);
  const { data: offline } = useService(() => isOffline(bookId), [bookId]);
  const [size, setSize] = useState(1.2);
  const [theme, setTheme] = useState<keyof typeof themes>(dark ? 'night' : 'paper');
  const [picked, setPicked] = useState<Selected | null>(null);
  const [panel, setPanel] = useState(false);
  const page = useRef<HTMLDivElement>(null);
  const speech = useSpeech();
  const n = state?.chapter ?? 0;
  const chapter = text?.chapters[n];

  useEffect(() => {
    // Offsets are counted in the paragraph's text, so they survive font and size changes.
    const read = () => {
      const s = getSelection();
      if (!s || s.isCollapsed || !s.rangeCount) return setPicked(null);
      const range = s.getRangeAt(0).cloneRange();
      const el = (node: Node) =>
        (node instanceof Element ? node : node.parentElement)?.closest<HTMLElement>('[data-p]');
      const p = el(range.startContainer);
      if (!p || !page.current?.contains(p)) return setPicked(null);
      // A triple click, or a drag past the end, finishes in the next block: keep the part in this paragraph.
      if (el(range.endContainer) !== p) range.setEnd(p, p.childNodes.length);
      const before = document.createRange();
      before.selectNodeContents(p);
      before.setEnd(range.startContainer, range.startOffset);
      const start = before.toString().length;
      const chosen = range.toString();
      setPicked(
        chosen.trim()
          ? { paragraph: Number(p.dataset.p), start, end: start + chosen.length, text: chosen }
          : null,
      );
    };
    document.addEventListener('selectionchange', read);
    return () => document.removeEventListener('selectionchange', read);
  }, []);

  if (error)
    return (
      <div className="wrap py-16">
        <Failed />
      </div>
    );
  if (!text || !chapter || !state)
    return (
      <div className="wrap py-16">
        <Loading className="h-[70vh]" />
      </div>
    );
  const { lang, dir } = textAttrs(chapter.paragraphs[0]);
  const [bg, fg] = themes[theme];
  const mine = state.highlights.filter((h) => h.chapter === n);
  const turn = (to: number) => {
    speech.stop();
    void setChapter(user.id, bookId, to);
    void logReading(user.id);
    page.current?.scrollIntoView();
  };
  const mark = (color: Highlight['color']) => {
    if (!picked) return;
    void addHighlight(user.id, bookId, { ...picked, chapter: n, color, note: '' });
    getSelection()?.removeAllRanges();
    setPicked(null);
    setPanel(true);
  };
  const paint = (p: string, i: number) => {
    const hs = mine.filter((h) => h.paragraph === i).sort((a, b) => a.start - b.start);
    const out: React.ReactNode[] = [];
    let at = 0;
    for (const h of hs) {
      out.push(
        p.slice(at, h.start),
        <mark key={h.id} style={{ background: marks[h.color], color: 'inherit' }}>
          {p.slice(h.start, h.end)}
        </mark>,
      );
      at = h.end;
    }
    return [...out, p.slice(at)];
  };
  const tool = 'icon-btn';
  return (
    <div className="py-6">
      <div className="wrap flex flex-wrap items-baseline justify-between gap-3">
        <h1 className="text-2xl!">
          <T>{title}</T>
        </h1>
        <Link to={back} className="link">
          {t('reader.back')}
        </Link>
      </div>
      <div
        role="toolbar"
        aria-label={t('reader.tools')}
        className="sticky top-[4.6rem] z-20 mt-3 border-y bg-bg"
      >
        <div className="wrap flex flex-wrap items-center gap-1 py-1">
          <button
            type="button"
            className={tool}
            aria-label={t('reader.smaller')}
            disabled={size <= 0.95}
            onClick={() => setSize(size - 0.1)}
          >
            <Minus aria-hidden />
          </button>
          <button
            type="button"
            className={tool}
            aria-label={t('reader.larger')}
            disabled={size >= 2}
            onClick={() => setSize(size + 0.1)}
          >
            <Plus aria-hidden />
          </button>
          <span role="group" aria-label={t('reader.theme')} className="mx-2 flex gap-1.5">
            {(Object.keys(themes) as (keyof typeof themes)[]).map((k) => (
              <button
                key={k}
                type="button"
                aria-pressed={theme === k}
                aria-label={t(`reader.${k}`)}
                title={t(`reader.${k}`)}
                onClick={() => setTheme(k)}
                className="size-9 rounded-full border-2 border-(--line-strong) aria-pressed:outline-3 aria-pressed:outline-offset-1 aria-pressed:outline-(--focus)"
                style={{ background: themes[k][0] }}
              />
            ))}
          </span>
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            disabled={!speech.supported}
            onClick={() => (speech.speaking ? speech.stop() : speech.speak(chapter.paragraphs))}
          >
            {speech.speaking ? (
              <Square aria-hidden className="size-4" />
            ) : (
              <Volume2 aria-hidden className="size-4" />
            )}
            {t(speech.speaking ? 'access.stop' : 'reader.listen')}
          </button>
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            aria-pressed={offline ?? false}
            onClick={() =>
              void toggleOffline(bookId, textId).then(
                () => toast(t(offline ? 'reader.offlineOff' : 'reader.offlineOn')),
                () => toast(t('common.failed')),
              )
            }
          >
            <Download aria-hidden className="size-4" />
            {t(offline ? 'reader.saved' : 'reader.save')}
          </button>
          <button
            type="button"
            className="btn btn-ghost btn-sm ms-auto"
            aria-expanded={panel}
            onClick={() => setPanel(!panel)}
          >
            <Highlighter aria-hidden className="size-4" />
            {t('reader.notes', { n: state.highlights.length + state.bookmarks.length })}
          </button>
        </div>
      </div>
      <div className="wrap mt-6 grid gap-8 lg:grid-cols-[14rem_minmax(0,1fr)] xl:grid-cols-[14rem_minmax(0,1fr)_19rem]">
        <nav aria-label={t('reader.contents')}>
          <ol className="grid gap-1 lg:sticky lg:top-40" lang={lang} dir={dir}>
            {text.chapters.map((c, i) => (
              <li key={c.title}>
                <button
                  type="button"
                  aria-current={i === n ? 'true' : undefined}
                  onClick={() => turn(i)}
                  className="w-full rounded-md px-3 py-2 text-start hover:bg-sunken aria-[current]:bg-sunken aria-[current]:font-semibold"
                >
                  {c.title}
                </button>
              </li>
            ))}
          </ol>
        </nav>
        <div>
          <div
            ref={page}
            className="scroll-mt-40 rounded-md border px-6 py-10 transition-colors duration-500 md:px-16 md:py-16"
            style={{ background: bg, color: fg }}
            lang={lang}
            dir={dir}
          >
            <h2 className="text-[clamp(1.8rem,3vw,2.8rem)]!">{chapter.title}</h2>
            <div
              className="mx-auto mt-6 max-w-[62ch]"
              style={{ fontSize: `${size}rem`, lineHeight: lang === 'ur' ? 2.3 : 1.75 }}
            >
              {chapter.paragraphs.map((p, i) => {
                const marked = state.bookmarks.some((b) => b.chapter === n && b.paragraph === i);
                return (
                  <div
                    key={i}
                    id={`p${i}`}
                    className="group relative mb-5 scroll-mt-48 rounded-sm transition-[background,box-shadow]"
                    style={
                      speech.index === i
                        ? {
                            background: 'rgb(233 169 59 / .22)',
                            boxShadow: '0 0 0 .5rem rgb(233 169 59 / .22)',
                          }
                        : undefined
                    }
                  >
                    <button
                      type="button"
                      aria-pressed={marked}
                      aria-label={t('reader.bookmark', { n: i + 1 })}
                      onClick={() => void toggleBookmark(user.id, bookId, n, i)}
                      className={`absolute -start-7 top-0 grid h-9 w-6 place-items-center md:-start-11 ${marked ? '' : 'opacity-35 hover:opacity-100 focus:opacity-100'}`}
                    >
                      <Bookmark
                        aria-hidden
                        className={`size-5 ${marked ? 'fill-terracotta stroke-terracotta' : ''}`}
                      />
                    </button>
                    <p data-p={i}>{paint(p, i)}</p>
                  </div>
                );
              })}
            </div>
          </div>
          <div className="mt-5 flex justify-between gap-3">
            <button type="button" className="btn btn-ghost" disabled={n === 0} onClick={() => turn(n - 1)}>
              {t('common.previous')}
            </button>
            <button
              type="button"
              className="btn"
              disabled={n === text.chapters.length - 1}
              onClick={() => turn(n + 1)}
            >
              {t('common.next')}
            </button>
          </div>
          <SampleNote className="mt-6">{t('reader.sample')}</SampleNote>
        </div>
        {panel && (
          <aside aria-label={t('reader.notesTitle')} className="lg:col-start-2 xl:col-start-3 xl:row-start-1">
            <h2 className="text-2xl!">{t('reader.notesTitle')}</h2>
            {!state.highlights.length && !state.bookmarks.length && (
              <p className="mt-2 text-muted">{t('reader.noNotes')}</p>
            )}
            <ul className="mt-3 grid gap-4">
              {state.highlights.map((h) => (
                <li key={h.id} className="card p-4">
                  <p {...textAttrs(h.text)}>
                    <mark style={{ background: marks[h.color], color: 'inherit' }}>
                      {h.text.length > 130 ? `${h.text.slice(0, 130)}...` : h.text}
                    </mark>
                  </p>
                  <label className="mt-3 block text-sm">
                    {t('reader.note')}
                    <textarea
                      className="field mt-1 min-h-16!"
                      dir="auto"
                      defaultValue={h.note}
                      onBlur={(e) =>
                        e.target.value !== h.note && void setNote(user.id, bookId, h.id, e.target.value)
                      }
                    />
                  </label>
                  <button
                    type="button"
                    className="link mt-2 text-sm"
                    onClick={() => void removeHighlight(user.id, bookId, h.id)}
                  >
                    {t('common.remove')}
                  </button>
                </li>
              ))}
              {state.bookmarks.map((b) => (
                <li key={`${b.chapter}-${b.paragraph}`}>
                  <button
                    type="button"
                    className="link text-start"
                    onClick={() => {
                      turn(b.chapter);
                      setTimeout(() => document.getElementById(`p${b.paragraph}`)?.scrollIntoView(), 80);
                    }}
                  >
                    <Bookmark aria-hidden className="me-1 inline size-4" />
                    <T>{text.chapters[b.chapter].title}</T>, {t('reader.para', { n: b.paragraph + 1 })}
                  </button>
                </li>
              ))}
            </ul>
          </aside>
        )}
      </div>
      {picked && (
        <div
          role="toolbar"
          aria-label={t('reader.highlight')}
          className="on-ink fixed bottom-20 left-1/2 z-[60] flex -translate-x-1/2 items-center gap-2 rounded-md border p-2 shadow-2xl"
        >
          <span className="px-2 text-sm">{t('reader.highlight')}</span>
          {(Object.keys(marks) as Highlight['color'][]).map((c) => (
            // Keeping the pointer press from moving focus preserves the text selection.
            <button
              key={c}
              type="button"
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => mark(c)}
              aria-label={t(`reader.${c}`)}
              className="size-11 rounded-full border-2 border-parchment"
              style={{ background: `var(--${c})` }}
            />
          ))}
        </div>
      )}
    </div>
  );
}
