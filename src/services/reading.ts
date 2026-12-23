import { db, type Highlight, type ReadingState } from './db';

export interface SampleText {
  id: string;
  title: string;
  language: 'en' | 'ur';
  note: string;
  chapters: { title: string; paragraphs: string[] }[];
}
const CACHE = 'wum-saved-items';
const url = (textId: string) => `${import.meta.env.BASE_URL}texts/${textId}.json`;

/** Offline copy first, then the network. */
export async function getText(textId: string): Promise<SampleText> {
  const saved = 'caches' in window ? await caches.open(CACHE).then((c) => c.match(url(textId))) : undefined;
  const res = saved ?? (await fetch(url(textId)));
  if (!res.ok) throw new Error('text-unavailable');
  return res.json();
}
export const isOffline = async (bookId: string) => db.get().offline.includes(bookId);
export async function toggleOffline(bookId: string, textId: string) {
  const on = db.get().offline.includes(bookId);
  const cache = await caches.open(CACHE);
  if (!on) await cache.add(url(textId));
  // Several sample books share one text, so the cached copy stays until its owner clears her data.
  db.set((s) => ({ offline: on ? s.offline.filter((b) => b !== bookId) : [...s.offline, bookId] }));
}
const empty: ReadingState = { chapter: 0, bookmarks: [], highlights: [], updatedAt: '' };
const key = (userId: string, bookId: string) => `${userId}:${bookId}`;
export const getReading = async (userId: string, bookId: string) =>
  db.get().reading[key(userId, bookId)] ?? empty;
const patch = (userId: string, bookId: string, f: (r: ReadingState) => Partial<ReadingState>) =>
  db.set((s) => {
    const k = key(userId, bookId);
    const r = s.reading[k] ?? empty;
    return { reading: { ...s.reading, [k]: { ...r, ...f(r), updatedAt: new Date().toISOString() } } };
  });
export const setChapter = async (u: string, b: string, chapter: number) => patch(u, b, () => ({ chapter }));
export const toggleBookmark = async (u: string, b: string, chapter: number, paragraph: number) =>
  patch(u, b, (r) => {
    const has = r.bookmarks.some((m) => m.chapter === chapter && m.paragraph === paragraph);
    return {
      bookmarks: has
        ? r.bookmarks.filter((m) => !(m.chapter === chapter && m.paragraph === paragraph))
        : [...r.bookmarks, { chapter, paragraph }],
    };
  });
/** A new highlight replaces any it overlaps in the same paragraph. */
export function mergeHighlight(list: Highlight[], h: Highlight): Highlight[] {
  return [
    ...list.filter(
      (x) => x.chapter !== h.chapter || x.paragraph !== h.paragraph || x.end <= h.start || x.start >= h.end,
    ),
    h,
  ];
}
export const addHighlight = async (u: string, b: string, h: Omit<Highlight, 'id'>) =>
  patch(u, b, (r) => ({ highlights: mergeHighlight(r.highlights, { ...h, id: db.id() }) }));
export const setNote = async (u: string, b: string, id: string, note: string) =>
  patch(u, b, (r) => ({ highlights: r.highlights.map((h) => (h.id === id ? { ...h, note } : h)) }));
export const removeHighlight = async (u: string, b: string, id: string) =>
  patch(u, b, (r) => ({ highlights: r.highlights.filter((h) => h.id !== id) }));
