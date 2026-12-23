import type { L10n } from '@/data/types';
import { addDays, isoDay } from '@/lib/time';
import {
  db,
  type LibraryRequest,
  type ReadingList,
  type RequestKind,
  type Review,
  type ThesisJourney,
  type User,
} from './db';

const now = () => new Date().toISOString();

/* Requests */
export const getRequests = async (userId?: string) =>
  db
    .get()
    .requests.filter((r) => !userId || r.userId === userId)
    .sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));
export async function sendRequest(
  userId: string | null,
  kind: RequestKind,
  title: string,
  details: string,
  contact?: string,
): Promise<LibraryRequest> {
  const request: LibraryRequest = {
    id: db.id(),
    userId,
    kind,
    title,
    details,
    contact,
    createdAt: now(),
    status: 'received',
  };
  db.set((s) => ({ requests: [...s.requests, request] }));
  return request;
}
export async function advanceRequest(id: string) {
  db.set((s) => ({
    requests: s.requests.map((r) =>
      r.id === id ? { ...r, status: r.status === 'received' ? 'in-progress' : 'done' } : r,
    ),
  }));
}

/* Thesis journey: draft -> similarity (librarian) -> supervisor (faculty) -> deposit (librarian) -> done */
export const getThesis = async (userId: string) => db.get().theses.find((t) => t.userId === userId) ?? null;
export async function getThesisQueue(user: User) {
  const { theses, users } = db.get();
  const stages =
    user.role === 'faculty' ? ['supervisor'] : user.role === 'librarian' ? ['similarity', 'deposit'] : [];
  return theses
    .filter((t) => t.waiting && stages.includes(t.stage))
    .map((t) => ({ ...t, name: users.find((u) => u.id === t.userId)?.name ?? '' }));
}
const patchThesis = (userId: string, patch: (t: ThesisJourney) => Partial<ThesisJourney>, key: string) =>
  db.set((s) => ({
    theses: s.theses.map((t) =>
      t.userId === userId ? { ...t, ...patch(t), log: [...t.log, { at: now(), key }] } : t,
    ),
  }));
export async function startThesis(userId: string, title: string) {
  db.set((s) => ({
    theses: [
      ...s.theses.filter((t) => t.userId !== userId),
      {
        userId,
        title,
        stage: 'draft',
        waiting: false,
        similarity: null,
        log: [{ at: now(), key: 'started' }],
      },
    ],
  }));
}
export const submitThesis = async (userId: string) =>
  patchThesis(userId, () => ({ stage: 'similarity', waiting: true }), 'submitted');
export async function decideThesis(userId: string, approve: boolean) {
  const stage = db.get().theses.find((t) => t.userId === userId)?.stage;
  if (!approve) return patchThesis(userId, () => ({ stage: 'draft', waiting: false }), 'returned');
  if (stage === 'similarity')
    return patchThesis(
      userId,
      (t) => ({ stage: 'supervisor', similarity: 6 + (t.title.length % 9) }),
      'similarity-passed',
    );
  if (stage === 'supervisor') return patchThesis(userId, () => ({ stage: 'deposit' }), 'supervisor-approved');
  if (stage === 'deposit') return patchThesis(userId, () => ({ stage: 'done', waiting: false }), 'deposited');
}

/* Reading circles, challenges and reviews */
export interface Circle {
  id: string;
  name: L10n;
  bookId: string;
  members: number;
  meets: L10n;
}
const circles: Circle[] = [
  {
    id: 'c1',
    name: { en: 'The Blue Brick Circle', ur: 'نیلی اینٹ حلقہ' },
    bookId: 'b010',
    members: 14,
    meets: { en: 'Mondays, Mattital', ur: 'پیر، مٹی تل' },
  },
  {
    id: 'c2',
    name: { en: 'First Drafts', ur: 'پہلا مسودہ' },
    bookId: 'b006',
    members: 9,
    meets: { en: 'Wednesdays, Katchery', ur: 'بدھ، کچہری' },
  },
  {
    id: 'c3',
    name: { en: 'Women in Code', ur: 'کوڈ والی خواتین' },
    bookId: 'b082',
    members: 21,
    meets: { en: 'Thursdays, online', ur: 'جمعرات، آن لائن' },
  },
  {
    id: 'c4',
    name: { en: 'Wasaib Voices', ur: 'وسیب کی آوازیں' },
    bookId: 'b026',
    members: 11,
    meets: { en: 'Fridays, Katchery', ur: 'جمعہ، کچہری' },
  },
];
export const getCircles = async (userId: string) => {
  const joined = db.get().circles[userId] ?? [];
  return circles.map((c) => ({
    ...c,
    joined: joined.includes(c.id),
    members: c.members + (joined.includes(c.id) ? 1 : 0),
  }));
};
export async function toggleCircle(userId: string, id: string) {
  db.set((s) => {
    const list = s.circles[userId] ?? [];
    return {
      circles: { ...s.circles, [userId]: list.includes(id) ? list.filter((c) => c !== id) : [...list, id] },
    };
  });
}
/** Consecutive days read, ending today or yesterday (today is not lost until it is over). */
export function streakLength(days: string[], today = new Date()): number {
  const set = new Set(days);
  let d = set.has(isoDay(today)) ? today : addDays(today, -1);
  let n = 0;
  while (set.has(isoDay(d))) {
    n++;
    d = addDays(d, -1);
  }
  return n;
}
export async function getStreak(userId: string) {
  const days = db.get().readingDays[userId] ?? [];
  const today = new Date();
  return {
    length: streakLength(days, today),
    readToday: days.includes(isoDay(today)),
    week: Array.from({ length: 7 }, (_, i) => addDays(today, i - 6)).map((d) => ({
      date: d.toISOString(),
      read: days.includes(isoDay(d)),
    })),
  };
}
export async function logReading(userId: string) {
  const today = isoDay(new Date());
  db.set((s) => {
    const list = s.readingDays[userId] ?? [];
    return list.includes(today) ? s : { readingDays: { ...s.readingDays, [userId]: [...list, today] } };
  });
}
export async function getChallenges(userId: string) {
  const { loans, reviews, reading, circles: joined, readingDays } = db.get();
  const mine = loans.filter((l) => l.userId === userId);
  const highlights = Object.entries(reading)
    .filter(([k]) => k.startsWith(`${userId}:`))
    .reduce((n, [, r]) => n + r.highlights.length, 0);
  return [
    { id: 'five-books', done: mine.length, goal: 5 },
    { id: 'week-streak', done: streakLength(readingDays[userId] ?? []), goal: 7 },
    { id: 'three-reviews', done: reviews.filter((r) => r.userId === userId).length, goal: 3 },
    { id: 'highlighter', done: highlights, goal: 3 },
    { id: 'two-circles', done: (joined[userId] ?? []).length, goal: 2 },
  ].map((c) => ({ ...c, done: Math.min(c.done, c.goal), earned: c.done >= c.goal }));
}
export const getReviews = async (bookId?: string): Promise<Review[]> =>
  db
    .get()
    .reviews.filter((r) => !bookId || r.bookId === bookId)
    .sort((a, b) => (a.at < b.at ? 1 : -1));
export async function addReview(user: User, bookId: string, rating: number, text: string) {
  db.set((s) => ({
    reviews: [
      ...s.reviews,
      { id: db.id(), bookId, userId: user.id, name: user.name, rating, text, at: now() },
    ],
  }));
}
export async function removeReview(id: string) {
  db.set((s) => ({ reviews: s.reviews.filter((r) => r.id !== id) }));
}

/* Course reserves */
export const getLists = async () => db.get().lists;
export async function addList(list: Omit<ReadingList, 'id'>) {
  db.set((s) => ({ lists: [{ ...list, id: db.id() }, ...s.lists] }));
}
export async function removeList(id: string) {
  db.set((s) => ({ lists: s.lists.filter((l) => l.id !== id) }));
}

/* Events, users, privacy */
export const getRsvps = async () => db.get().rsvps;
export async function toggleRsvp(id: string) {
  db.set((s) => ({ rsvps: s.rsvps.includes(id) ? s.rsvps.filter((x) => x !== id) : [...s.rsvps, id] }));
}
export const getUsers = async () => db.get().users;
export async function toggleUser(id: string) {
  db.set((s) => ({ users: s.users.map((u) => (u.id === id ? { ...u, active: !u.active } : u)) }));
}
export async function eraseMyData() {
  db.reset();
  if ('caches' in window) await caches.delete('wum-saved-items');
}
