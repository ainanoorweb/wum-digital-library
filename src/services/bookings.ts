import { rooms } from '@/config/library';
import { db, type Booking, type User } from './db';

export type BookingView = Booking & { userName: string; program: string };
const isCabin = (roomId: string) => rooms.find((r) => r.id === roomId)?.kind === 'cabin';
export const mayBookCabin = (u: User) => u.role !== 'student' || ['MPhil', 'PhD'].includes(u.program);

export async function getBookings(): Promise<BookingView[]> {
  const { bookings, users } = db.get();
  return bookings
    .map((b) => {
      const u = users.find((x) => x.id === b.userId);
      return { ...b, userName: u?.name ?? '', program: u?.program ?? '' };
    })
    .sort((a, b) => (a.date + a.slot < b.date + b.slot ? -1 : 1));
}
export type BookingError = 'taken' | 'not-eligible';
export async function book(
  user: User,
  roomId: string,
  date: string,
  slot: string,
  purpose: string,
): Promise<BookingError | null> {
  if (isCabin(roomId) && !mayBookCabin(user)) return 'not-eligible';
  if (
    db
      .get()
      .bookings.some(
        (b) => b.roomId === roomId && b.date === date && b.slot === slot && b.status !== 'declined',
      )
  )
    return 'taken';
  // Student cabin requests go to the department head and then the librarian. Everything else is confirmed at once.
  const status = isCabin(roomId) && user.role === 'student' ? 'pending-head' : 'approved';
  db.set((s) => ({
    bookings: [...s.bookings, { id: db.id(), userId: user.id, roomId, date, slot, purpose, status }],
  }));
  return null;
}
export async function decide(id: string, approve: boolean) {
  db.set((s) => ({
    bookings: s.bookings.map((b) =>
      b.id !== id
        ? b
        : {
            ...b,
            status: !approve ? 'declined' : b.status === 'pending-head' ? 'pending-librarian' : 'approved',
          },
    ),
  }));
}
export async function cancelBooking(id: string) {
  db.set((s) => ({ bookings: s.bookings.filter((b) => b.id !== id) }));
}
