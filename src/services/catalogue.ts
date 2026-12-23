import type {
  Book,
  Faq,
  HeritageItem,
  LibraryEvent,
  NewsItem,
  PastPaper,
  ResearchItem,
  Resource,
  StaffMember,
  Subject,
  Thesis,
  WishItem,
} from '@/data/types';
import { db } from './db';

/** Reads the sample JSON. Each file is its own chunk, fetched the first time it is needed. */
const json = <T>(load: () => Promise<{ default: unknown }>) => {
  let cache: Promise<T> | undefined;
  return () =>
    (cache ??= load()
      .then((m) => m.default as T)
      .catch((e) => ((cache = undefined), Promise.reject(e))));
};
const allBooks = json<Book[]>(() => import('@/data/books.json'));
export const getSubjects = json<Subject[]>(() => import('@/data/subjects.json'));
export const getTheses = json<Thesis[]>(() => import('@/data/theses.json'));
export const getResearch = json<ResearchItem[]>(() => import('@/data/research.json'));
export const getResources = json<Resource[]>(() => import('@/data/resources.json'));
export const getNews = json<NewsItem[]>(() => import('@/data/news.json'));
export const getStaff = json<StaffMember[]>(() => import('@/data/staff.json'));
export const getHeritage = json<HeritageItem[]>(() => import('@/data/heritage.json'));
export const getPastPapers = json<PastPaper[]>(() => import('@/data/papers.json'));
export const getFaqs = json<Faq[]>(() => import('@/data/faqs.json'));
const allEvents = json<LibraryEvent[]>(() => import('@/data/events.json'));
const allWishes = json<WishItem[]>(() => import('@/data/wishlist.json'));

export async function getBooks(): Promise<Book[]> {
  const base = await allBooks();
  const { booksAdded, booksRemoved, bookEdits, loans } = db.get();
  // Copies lent out in the demo come off the shelf counts.
  const out = loans.filter((l) => !l.returnedAt && l.id.startsWith('x')).map((l) => l.bookId);
  return [...booksAdded, ...base]
    .filter((b) => !booksRemoved.includes(b.id))
    .map((b) => {
      const edited = bookEdits[b.id] ? { ...b, ...bookEdits[b.id] } : b;
      let n = out.filter((id) => id === b.id).length;
      if (!n) return edited;
      const copies = structuredClone(edited.copies);
      for (const c of [copies.katchery, copies.mattital]) {
        const take = Math.min(n, c.available);
        c.available -= take;
        n -= take;
      }
      return { ...edited, copies };
    });
}
export const getBook = async (id: string) => (await getBooks()).find((b) => b.id === id) ?? null;
export const getNewArrivals = async (n = 14) =>
  [...(await getBooks())].sort((a, b) => a.addedDaysAgo - b.addedDaysAgo).slice(0, n);
export async function getRelated(book: Book, n = 6) {
  const score = (b: Book) =>
    (b.subject === book.subject ? 3 : 0) +
    b.keywords.filter((k) => book.keywords.includes(k)).length +
    (b.language === book.language ? 0.5 : 0);
  return (await getBooks())
    .filter((b) => b.id !== book.id)
    .sort((a, b) => score(b) - score(a))
    .slice(0, n);
}
export async function getEvents() {
  const { eventsAdded, eventsRemoved } = db.get();
  return [...eventsAdded, ...(await allEvents())]
    .filter((e) => !eventsRemoved.includes(e.id))
    .sort((a, b) => a.inDays - b.inDays);
}
export async function getWishlist() {
  const { wishesAdded, wishesRemoved, pledges } = db.get();
  return [...wishesAdded, ...(await allWishes())]
    .filter((w) => !wishesRemoved.includes(w.id))
    .map((w) => (pledges.some((p) => p.wishId === w.id) ? { ...w, status: 'pledged' as const } : w));
}
export async function pledge(wishId: string, name: string, message: string) {
  db.set((s) => ({
    pledges: [...s.pledges, { id: db.id(), wishId, name, message, at: new Date().toISOString() }],
  }));
}

/* Librarian tools */
export async function saveBook(book: Book) {
  db.set((s) =>
    s.booksAdded.some((b) => b.id === book.id)
      ? { booksAdded: s.booksAdded.map((b) => (b.id === book.id ? book : b)) }
      : { bookEdits: { ...s.bookEdits, [book.id]: book } },
  );
}
export async function addBook(
  input: Pick<Book, 'title' | 'author' | 'subject' | 'year' | 'callNumber' | 'language'>,
) {
  const book: Book = {
    ...input,
    id: `n${db.id()}`,
    publisher: 'Library',
    edition: 1,
    pages: 0,
    isbn: '',
    format: 'print',
    textId: null,
    copies: { katchery: { total: 1, available: 1 }, mattital: { total: 0, available: 0 } },
    description: { en: 'Added by a librarian in this preview.', ur: 'اس پیش منظر میں لائبریرین نے شامل کی۔' },
    keywords: [],
    rating: 0,
    addedDaysAgo: 0,
    sample: true,
  };
  db.set((s) => ({ booksAdded: [book, ...s.booksAdded] }));
  return book;
}
export async function removeBook(id: string) {
  db.set((s) => ({
    booksRemoved: [...s.booksRemoved, id],
    booksAdded: s.booksAdded.filter((b) => b.id !== id),
  }));
}
export async function addEvent(e: Omit<LibraryEvent, 'id'>) {
  db.set((s) => ({ eventsAdded: [...s.eventsAdded, { ...e, id: `e${db.id()}` }] }));
}
export async function removeEvent(id: string) {
  db.set((s) => ({ eventsRemoved: [...s.eventsRemoved, id] }));
}
export async function addWish(w: Omit<WishItem, 'id' | 'wantedBy' | 'status'>) {
  db.set((s) => ({
    wishesAdded: [...s.wishesAdded, { ...w, id: `w${db.id()}`, wantedBy: 1, status: 'open' }],
  }));
}
export async function removeWish(id: string) {
  db.set((s) => ({ wishesRemoved: [...s.wishesRemoved, id] }));
}
export const getAnnouncement = async () => db.get().announcement;
export async function setAnnouncement(a: Data['announcement']) {
  db.set({ announcement: a });
}
type Data = ReturnType<typeof db.get>;
