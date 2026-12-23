import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Book, Campus, L10n, LibraryEvent, Role, WishItem } from '@/data/types';
import { addDays, isoDay, skipWeekend } from '@/lib/time';

/**
 * The preview's stand-in for a server: one record store in this browser's localStorage.
 * Only files in src/services may import it. Pages call the services, which already return promises, so each
 * service can move to Supabase or Koha without changes to a page.
 */
export interface Loan {
  id: string;
  userId: string;
  bookId: string;
  borrowedAt: string;
  dueAt: string;
  renewals: number;
  returnedAt?: string;
}
export interface Hold {
  id: string;
  userId: string;
  bookId: string;
  campus: Campus;
  placedAt: string;
  status: 'waiting' | 'ready';
}
export type BookingStatus = 'pending-head' | 'pending-librarian' | 'approved' | 'declined';
export interface Booking {
  id: string;
  userId: string;
  roomId: string;
  date: string;
  slot: string;
  purpose: string;
  status: BookingStatus;
}
export type RequestKind = 'purchase' | 'ill' | 'article' | 'plagiarism' | 'orientation' | 'question';
export interface LibraryRequest {
  id: string;
  userId: string | null;
  kind: RequestKind;
  title: string;
  details: string;
  contact?: string;
  createdAt: string;
  status: 'received' | 'in-progress' | 'done';
}
export interface Highlight {
  id: string;
  start: number;
  end: number;
  chapter: number;
  paragraph: number;
  color: 'saffron' | 'turquoise' | 'rosewood';
  note: string;
  text: string;
}
export interface ReadingState {
  chapter: number;
  bookmarks: { chapter: number; paragraph: number }[];
  highlights: Highlight[];
  updatedAt: string;
}
export type ThesisStage = 'draft' | 'similarity' | 'supervisor' | 'deposit' | 'done';
export interface ThesisJourney {
  userId: string;
  title: string;
  stage: ThesisStage;
  waiting: boolean;
  similarity: number | null;
  log: { at: string; key: string }[];
}
export interface Review {
  id: string;
  bookId: string;
  userId: string;
  name: string;
  rating: number;
  text: string;
  at: string;
}
export interface ReadingList {
  id: string;
  ownerId: string;
  course: string;
  title: string;
  bookIds: string[];
  note: string;
}
export interface Pledge {
  id: string;
  wishId: string;
  name: string;
  message: string;
  at: string;
}
export interface User {
  id: string;
  username: string;
  name: string;
  role: Role;
  department: string;
  program: string;
  isHead?: boolean;
  active: boolean;
}

export interface Data {
  users: User[];
  loans: Loan[];
  holds: Hold[];
  bookings: Booking[];
  requests: LibraryRequest[];
  theses: ThesisJourney[];
  reviews: Review[];
  lists: ReadingList[];
  pledges: Pledge[];
  saved: Record<string, string[]>;
  offline: string[];
  reading: Record<string, ReadingState>;
  readingDays: Record<string, string[]>;
  circles: Record<string, string[]>;
  rsvps: string[];
  bookEdits: Record<string, Partial<Book>>;
  booksAdded: Book[];
  booksRemoved: string[];
  announcement: L10n | null;
  eventsAdded: LibraryEvent[];
  eventsRemoved: string[];
  wishesAdded: WishItem[];
  wishesRemoved: string[];
}

export function seed(now = new Date()): Data {
  const at = (n: number) => addDays(now, n).toISOString();
  const workday = (n: number) => isoDay(skipWeekend(addDays(now, n)));
  return {
    users: [
      {
        id: 'u1',
        username: 'demo.student',
        name: 'Zara Demo',
        role: 'student',
        department: 'cs',
        program: 'MPhil',
        active: true,
      },
      {
        id: 'u2',
        username: 'demo.faculty',
        name: 'Dr. Saima Demo',
        role: 'faculty',
        department: 'cs',
        program: 'Faculty',
        isHead: true,
        active: true,
      },
      {
        id: 'u3',
        username: 'demo.librarian',
        name: 'Rukhsana Demo',
        role: 'librarian',
        department: 'english',
        program: 'Library',
        active: true,
      },
      {
        id: 'u4',
        username: 'sample.reader1',
        name: 'Hira Sample',
        role: 'student',
        department: 'botany',
        program: 'BS',
        active: true,
      },
      {
        id: 'u5',
        username: 'sample.reader2',
        name: 'Noor Sample',
        role: 'student',
        department: 'urdu',
        program: 'PhD',
        active: true,
      },
    ],
    loans: [
      { id: 'l1', userId: 'u1', bookId: 'b082', borrowedAt: at(-11), dueAt: at(3), renewals: 0 },
      { id: 'l2', userId: 'u1', bookId: 'b084', borrowedAt: at(-4), dueAt: at(10), renewals: 0 },
      { id: 'l3', userId: 'u1', bookId: 'b130', borrowedAt: at(-17), dueAt: at(-3), renewals: 1 },
      {
        id: 'l4',
        userId: 'u1',
        bookId: 'b040',
        borrowedAt: at(-60),
        dueAt: at(-46),
        renewals: 0,
        returnedAt: at(-48),
      },
      {
        id: 'l5',
        userId: 'u1',
        bookId: 'b071',
        borrowedAt: at(-90),
        dueAt: at(-76),
        renewals: 1,
        returnedAt: at(-70),
      },
      { id: 'l6', userId: 'u2', bookId: 'b088', borrowedAt: at(-6), dueAt: at(8), renewals: 0 },
      { id: 'l7', userId: 'u4', bookId: 'b114', borrowedAt: at(-13), dueAt: at(1), renewals: 0 },
      { id: 'l8', userId: 'u5', bookId: 'b006', borrowedAt: at(-20), dueAt: at(-6), renewals: 2 },
    ],
    holds: [
      { id: 'h1', userId: 'u1', bookId: 'b085', campus: 'katchery', placedAt: at(-2), status: 'ready' },
      { id: 'h2', userId: 'u1', bookId: 'b137', campus: 'mattital', placedAt: at(-1), status: 'waiting' },
    ],
    bookings: [
      {
        id: 'k1',
        userId: 'u1',
        roomId: 'cabin-1',
        date: workday(2),
        slot: '09:30',
        purpose: 'Thesis writing',
        status: 'pending-head',
      },
      {
        id: 'k2',
        userId: 'u5',
        roomId: 'cabin-2',
        date: workday(2),
        slot: '11:00',
        purpose: 'Archive notes',
        status: 'pending-librarian',
      },
      {
        id: 'k3',
        userId: 'u4',
        roomId: 'group-1',
        date: workday(1),
        slot: '11:00',
        purpose: 'Botany project',
        status: 'approved',
      },
    ],
    requests: [
      {
        id: 'q1',
        userId: 'u1',
        kind: 'purchase',
        title: 'Practical Neural Networks for Small Machines',
        details: 'For my MPhil experiments.',
        createdAt: at(-8),
        status: 'in-progress',
      },
      {
        id: 'q2',
        userId: 'u1',
        kind: 'article',
        title: 'A survey article on Nastaliq OCR',
        details: 'Needed for the literature review.',
        createdAt: at(-15),
        status: 'done',
      },
    ],
    theses: [
      {
        userId: 'u1',
        title: 'Lightweight Recognition of Handwritten Nastaliq',
        stage: 'draft',
        waiting: false,
        similarity: null,
        log: [{ at: at(-30), key: 'started' }],
      },
      {
        userId: 'u5',
        title: 'اردو نظم میں دریا کی علامت',
        stage: 'supervisor',
        waiting: true,
        similarity: 9,
        log: [
          { at: at(-40), key: 'started' },
          { at: at(-9), key: 'similarity-passed' },
        ],
      },
    ],
    reviews: [
      {
        id: 'v1',
        bookId: 'b082',
        userId: 'u4',
        name: 'Hira Sample',
        rating: 5,
        text: 'The loom drawings made recursion click for me.',
        at: at(-12),
      },
      {
        id: 'v2',
        bookId: 'b002',
        userId: 'u5',
        name: 'Noor Sample',
        rating: 4,
        text: 'Quiet and exact. I read the river chapter twice.',
        at: at(-20),
      },
      {
        id: 'v3',
        bookId: 'b010',
        userId: 'u5',
        name: 'Noor Sample',
        rating: 5,
        text: 'نیلی اینٹوں والا باب بلند آواز میں پڑھنے کے لائق ہے۔',
        at: at(-5),
      },
    ],
    lists: [
      {
        id: 'g1',
        ownerId: 'u2',
        course: 'CS-201',
        title: 'Data Structures: core reading',
        bookIds: ['b084', 'b082', 'b086'],
        note: 'Chapters 1 to 4 before the mid-term.',
      },
      {
        id: 'g2',
        ownerId: 'u2',
        course: 'CS-405',
        title: 'Machine learning for local scripts',
        bookIds: ['b085', 'b094'],
        note: 'Bring one question to class.',
      },
    ],
    pledges: [],
    saved: { u1: ['b085', 'b010', 'b112'] },
    offline: [],
    reading: {},
    readingDays: { u1: [6, 4, 3, 2, 1].map((n) => isoDay(addDays(now, -n))) },
    circles: { u1: ['c1'] },
    rsvps: [],
    bookEdits: {},
    booksAdded: [],
    booksRemoved: [],
    announcement: null,
    eventsAdded: [],
    eventsRemoved: [],
    wishesAdded: [],
    wishesRemoved: [],
  };
}

export const useDb = create<Data>()(persist(() => seed(), { name: 'wum-library-demo', version: 1 }));
export const db = {
  get: useDb.getState,
  set: useDb.setState,
  reset: () => useDb.setState(seed(), true),
  id: () => Math.random().toString(36).slice(2, 10),
};
