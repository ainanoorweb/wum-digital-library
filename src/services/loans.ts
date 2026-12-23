import { library } from '@/config/library';
import type { Book, Campus } from '@/data/types';
import { addDays, daysUntil } from '@/lib/time';
import { getBooks } from './catalogue';
import { db, type Hold, type Loan } from './db';

export type LoanView = Loan & { book: Book; daysLeft: number; fine: number; canRenew: boolean };
export const fineFor = (daysLeft: number) => Math.max(0, -daysLeft) * library.finePerDay;

const view = (l: Loan, book: Book): LoanView => {
  const daysLeft = daysUntil(l.dueAt);
  const heldByOther = db.get().holds.some((h) => h.bookId === l.bookId && h.userId !== l.userId);
  return {
    ...l,
    book,
    daysLeft,
    fine: l.returnedAt ? 0 : fineFor(daysLeft),
    canRenew: daysLeft >= 0 && l.renewals < library.maxRenewals && !heldByOther,
  };
};
export async function getLoans(userId?: string) {
  const books = new Map((await getBooks()).map((b) => [b.id, b]));
  const all = db
    .get()
    .loans.filter((l) => (!userId || l.userId === userId) && books.has(l.bookId))
    .map((l) => view(l, books.get(l.bookId)!));
  return {
    current: all.filter((l) => !l.returnedAt).sort((a, b) => a.daysLeft - b.daysLeft),
    history: all.filter((l) => l.returnedAt).sort((a, b) => (a.returnedAt! < b.returnedAt! ? 1 : -1)),
  };
}
/** An overdue book must come back first: renewing it would wipe the fine. */
export async function renew(loanId: string) {
  db.set((s) => ({
    loans: s.loans.map((l) =>
      l.id === loanId && daysUntil(l.dueAt) >= 0 && l.renewals < library.maxRenewals
        ? { ...l, renewals: l.renewals + 1, dueAt: addDays(new Date(), library.loanDays).toISOString() }
        : l,
    ),
  }));
}
export async function returnBook(loanId: string) {
  db.set((s) => {
    const loan = s.loans.find((l) => l.id === loanId);
    const next = s.holds.find((h) => h.bookId === loan?.bookId && h.status === 'waiting');
    return {
      loans: s.loans.map((l) => (l.id === loanId ? { ...l, returnedAt: new Date().toISOString() } : l)),
      holds: s.holds.map((h) => (h === next ? { ...h, status: 'ready' as const } : h)),
    };
  });
}
export const limitFor = (program: string) => (library.borrowLimit as Record<string, number>)[program] ?? 3;
export type LendError = 'unknown-user' | 'unknown-book' | 'limit' | 'none-left';
export async function lend(username: string, bookId: string): Promise<LendError | null> {
  const { users, loans } = db.get();
  const user = users.find((u) => u.username === username);
  const book = (await getBooks()).find((b) => b.id === bookId || b.callNumber === bookId);
  if (!user) return 'unknown-user';
  if (!book) return 'unknown-book';
  if (loans.filter((l) => l.userId === user.id && !l.returnedAt).length >= limitFor(user.program))
    return 'limit';
  if (book.copies.katchery.available + book.copies.mattital.available < 1) return 'none-left';
  const now = new Date();
  // The "x" prefix marks loans made in the demo, which reduce the shelf counts.
  db.set((s) => ({
    loans: [
      ...s.loans,
      {
        id: `x${db.id()}`,
        userId: user.id,
        bookId: book.id,
        borrowedAt: now.toISOString(),
        dueAt: addDays(now, library.loanDays).toISOString(),
        renewals: 0,
      },
    ],
    holds: s.holds.filter((h) => !(h.bookId === book.id && h.userId === user.id)),
  }));
  return null;
}
export async function getHolds(userId: string): Promise<(Hold & { book: Book })[]> {
  const books = new Map((await getBooks()).map((b) => [b.id, b]));
  return db
    .get()
    .holds.filter((h) => h.userId === userId && books.has(h.bookId))
    .map((h) => ({ ...h, book: books.get(h.bookId)! }));
}
export async function placeHold(userId: string, book: Book, campus: Campus) {
  if (db.get().holds.some((h) => h.userId === userId && h.bookId === book.id)) return;
  const status = book.copies[campus].available > 0 ? 'ready' : 'waiting';
  db.set((s) => ({
    holds: [
      ...s.holds,
      { id: db.id(), userId, bookId: book.id, campus, placedAt: new Date().toISOString(), status },
    ],
  }));
}
export async function cancelHold(id: string) {
  db.set((s) => ({ holds: s.holds.filter((h) => h.id !== id) }));
}
export const getSaved = async (userId: string) => {
  const ids = db.get().saved[userId] ?? [];
  return (await getBooks()).filter((b) => ids.includes(b.id));
};
export async function toggleSaved(userId: string, bookId: string) {
  db.set((s) => {
    const list = s.saved[userId] ?? [];
    return {
      saved: {
        ...s.saved,
        [userId]: list.includes(bookId) ? list.filter((b) => b !== bookId) : [...list, bookId],
      },
    };
  });
}
/** Books from the subjects this reader borrows and saves, leaving out what she already has. */
export async function getRecommendations(userId: string, n = 6) {
  const { loans, saved, users } = db.get();
  const seen = new Set([
    ...loans.filter((l) => l.userId === userId).map((l) => l.bookId),
    ...(saved[userId] ?? []),
  ]);
  const books = await getBooks();
  const weight: Record<string, number> = { [users.find((u) => u.id === userId)?.department ?? '']: 1 };
  for (const b of books) if (seen.has(b.id)) weight[b.subject] = (weight[b.subject] ?? 0) + 1;
  return books
    .filter((b) => !seen.has(b.id) && weight[b.subject])
    .sort((a, b) => weight[b.subject] + b.rating - (weight[a.subject] + a.rating))
    .slice(0, n);
}
