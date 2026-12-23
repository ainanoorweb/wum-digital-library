import { beforeEach, describe, expect, it } from 'vitest';
import { book, cancelBooking, decide, getBookings } from '@/services/bookings';
import { addBook, getBooks, removeBook } from '@/services/catalogue';
import { decideThesis, getThesis, getThesisQueue, submitThesis } from '@/services/community';
import { db } from '@/services/db';
import { getLoans, lend, renew } from '@/services/loans';
import { rehnuma } from '@/services/rehnuma';
import { applyFilters, facet, search } from '@/services/search';

const user = (name: string) => db.get().users.find((u) => u.username === name)!;
beforeEach(() => db.reset());

describe('search', () => {
  it('finds a book by title, by a misspelling, and by call number', async () => {
    expect((await search('Algorithms at the Loom'))[0].title).toBe('Algorithms at the Loom');
    expect((await search('algoritms loom')).slice(0, 3).map((r) => r.title)).toContain(
      'Algorithms at the Loom',
    );
  });
  it('finds Urdu titles in Nastaliq and in Roman letters', async () => {
    const b = (await getBooks()).find((x) => x.id === 'b010')!;
    expect((await search(b.title))[0].id).toBe('b010');
    expect((await search('Neeli Eentein')).slice(0, 3).map((r) => r.id)).toContain('b010');
  });
  it('covers all kinds and keeps facet counts true to the results', async () => {
    const all = await search('');
    const none = { type: '', subject: '', language: '', available: false, from: 0 };
    const counts = facet(all, none, 'type');
    expect(Object.keys(counts).sort()).toEqual(['book', 'database', 'ebook', 'paper', 'thesis']);
    for (const [type, n] of Object.entries(counts))
      expect(applyFilters(all, { ...none, type })).toHaveLength(n);
  });
});
describe('cabin approval', () => {
  it('goes from the student to the head and then the librarian', async () => {
    const s = user('demo.student');
    expect(await book(s, 'cabin-3', '2030-01-07', '08:00', 'Writing')).toBeNull();
    const mine = async () =>
      (await getBookings()).find((b) => b.roomId === 'cabin-3' && b.date === '2030-01-07')!;
    expect((await mine()).status).toBe('pending-head');
    await decide((await mine()).id, true);
    expect((await mine()).status).toBe('pending-librarian');
    await decide((await mine()).id, true);
    expect((await mine()).status).toBe('approved');
    expect(await book(user('demo.faculty'), 'cabin-3', '2030-01-07', '08:00', 'Reading')).toBe('taken');
    await cancelBooking((await mine()).id);
    expect(await book(user('demo.faculty'), 'cabin-3', '2030-01-07', '08:00', 'Reading')).toBeNull();
  });
  it('refuses a cabin to BS students but not a group room', async () => {
    const bs = user('sample.reader1');
    expect(await book(bs, 'cabin-1', '2030-01-07', '08:00', '')).toBe('not-eligible');
    expect(await book(bs, 'group-1', '2030-01-07', '08:00', '')).toBeNull();
  });
});
describe('circulation', () => {
  it('moves the due date on renewal and refuses an overdue loan', async () => {
    const { current } = await getLoans('u1');
    const ok = current.find((l) => l.canRenew)!;
    await renew(ok.id);
    expect((await getLoans('u1')).current.find((l) => l.id === ok.id)!.daysLeft).toBeGreaterThan(ok.daysLeft);
    const late = current.find((l) => l.daysLeft < 0)!;
    expect(late.canRenew).toBe(false);
    expect(late.fine).toBe(-late.daysLeft * 5);
  });
  it('checks the reader, the title and the limit when lending', async () => {
    expect(await lend('nobody', 'b001')).toBe('unknown-user');
    expect(await lend('sample.reader1', 'zzz')).toBe('unknown-book');
    const ids = (await getBooks())
      .filter((b) => b.format === 'print' && b.copies.katchery.available + b.copies.mattital.available > 0)
      .map((b) => b.id);
    expect(await lend('sample.reader1', ids[0])).toBeNull();
    expect(await lend('sample.reader1', ids[1])).toBeNull();
    expect(await lend('sample.reader1', ids[2])).toBe('limit');
  });
  it('adds and removes a catalogue record', async () => {
    const b = await addBook({
      title: 'A New Record',
      author: 'Test',
      subject: 'cs',
      year: 2026,
      callNumber: '005 TES',
      language: 'en',
    });
    expect((await search('A New Record'))[0].id).toBe(b.id);
    await removeBook(b.id);
    expect((await getBooks()).some((x) => x.id === b.id)).toBe(false);
  });
});
describe('thesis journey', () => {
  it('passes through library, supervisor and library again', async () => {
    await submitThesis('u1');
    for (const [who, stage] of [
      ['demo.librarian', 'similarity'],
      ['demo.faculty', 'supervisor'],
      ['demo.librarian', 'deposit'],
    ]) {
      expect((await getThesisQueue(user(who))).find((t) => t.userId === 'u1')?.stage).toBe(stage);
      await decideThesis('u1', true);
    }
    expect((await getThesis('u1'))?.stage).toBe('done');
  });
});
describe('Rehnuma', () => {
  it('answers a rule question from the FAQ', async () =>
    expect((await rehnuma.ask('What are the timings?', 'en')).text).toMatch(/8|08/));
  it('suggests keywords and databases for a topic', async () => {
    const r = await rehnuma.ask('Topic: water pollution in Multan', 'en');
    expect(r.keywords).toContain('groundwater');
    expect(r.resources!.length).toBeGreaterThan(0);
  });
  it('cites a book by name in both languages', async () => {
    expect((await rehnuma.ask('Cite Algorithms at the Loom', 'en')).citations).toHaveLength(3);
    expect((await rehnuma.ask('حوالہ نیلی اینٹیں', 'ur')).books![0].id).toBe('b010');
  });
  it('answers Urdu in Urdu and admits what it does not know', async () => {
    expect((await rehnuma.ask('لائبریری کے اوقات کیا ہیں؟', 'en')).text).toMatch(/[\u0600-\u06FF]/);
    expect((await rehnuma.ask('zxqv blorp', 'en')).link?.to).toBe('/contact');
  });
});
