import { describe, expect, it } from 'vitest';
import { cite } from '@/lib/citations';
import { ipInRanges, isIpv4 } from '@/lib/network';
import { locateShelf, pathToShelf } from '@/lib/shelves';
import { normalise, textAttrs } from '@/lib/text';
import { openState, simulatedOccupancy } from '@/services/pulse';
import { streakLength } from '@/services/community';
import { mergeHighlight } from '@/services/reading';
import type { Highlight } from '@/services/db';
import books from '@/data/books.json';

const karachi = (s: string) => new Date(`${s}+05:00`);

describe('text', () => {
  it('treats Arabic and Urdu letter forms as the same', () =>
    expect(normalise('كتابي')).toBe(normalise('کتابی')));
  it('sets direction from the script', () => {
    expect(textAttrs('نیلی')).toEqual({ lang: 'ur', dir: 'rtl' });
    expect(textAttrs('Blue').dir).toBe('ltr');
  });
});
describe('citations', () => {
  const b = books.find((x) => x.id === 'b082')!;
  it('puts the author, year and title into each style', () => {
    for (const style of ['apa', 'mla', 'chicago'] as const) {
      const c = cite(b as never, style);
      expect(c).toContain(b.title);
      expect(c).toContain(String(b.year));
      expect(c).toContain(b.publisher);
    }
    expect(cite(b as never, 'apa')).toContain(`(${b.year})`);
  });
});
describe('campus network', () => {
  it('matches CIDR ranges at their edges', () => {
    expect(ipInRanges('203.0.113.0', ['203.0.113.0/24'])).toBe(true);
    expect(ipInRanges('203.0.114.0', ['203.0.113.0/24'])).toBe(false);
    expect(ipInRanges('198.51.100.127', ['198.51.100.0/25'])).toBe(true);
    expect(ipInRanges('198.51.100.128', ['198.51.100.0/25'])).toBe(false);
  });
  it('rejects malformed addresses', () => {
    for (const bad of ['', '1.2.3', '1.2.3.256', 'a.b.c.d', '1.2.3.4.5']) expect(isIpv4(bad)).toBe(false);
  });
});
describe('shelf finder', () => {
  it('puts low numbers downstairs and high numbers upstairs', () => {
    expect(locateShelf('005.1 ALG', 'katchery')).toMatchObject({ level: 0, from: 0 });
    expect(locateShelf('891.439', 'mattital')).toMatchObject({ level: 1, from: 850 });
    expect(locateShelf('hello', 'katchery')).toBeNull();
  });
  it('places every printed book in the catalogue', () => {
    for (const b of books.filter((x) => x.format === 'print')) {
      const s = locateShelf(b.callNumber, 'katchery');
      expect(s, b.callNumber).not.toBeNull();
      expect(pathToShelf(s!)).toHaveLength(4);
    }
  });
});
describe('opening hours in Karachi time', () => {
  it.each([
    ['2026-01-07T07:30:00', 'closed', 30],
    ['2026-01-07T08:00:00', 'open', 330],
    ['2026-01-07T13:30:00', 'break', 60],
    ['2026-01-07T14:30:00', 'open', 90],
    ['2026-01-07T16:00:00', 'closed', null],
    ['2026-01-10T11:00:00', 'closed', null],
  ])('%s is %s', (at, state, changesIn) => expect(openState(karachi(at))).toEqual({ state, changesIn }));
  it('has an empty library when closed and a sensible share when open', () => {
    expect(simulatedOccupancy(karachi('2026-01-10T11:00:00'), 0)).toBe(0);
    for (let f = 0; f < 4; f++) {
      const n = simulatedOccupancy(karachi('2026-01-07T11:00:00'), f);
      expect(n).toBeGreaterThan(0.3);
      expect(n).toBeLessThan(1);
    }
  });
});
describe('reading', () => {
  it('keeps yesterday alive until today ends, and breaks on a gap', () => {
    const today = karachi('2026-03-10T09:00:00');
    expect(streakLength(['2026-03-08', '2026-03-09'], today)).toBe(2);
    expect(streakLength(['2026-03-08', '2026-03-09', '2026-03-10'], today)).toBe(3);
    expect(streakLength(['2026-03-07', '2026-03-08'], today)).toBe(0);
  });
  it('replaces highlights that overlap and keeps neighbours', () => {
    const h = (id: string, start: number, end: number): Highlight => ({
      id,
      start,
      end,
      chapter: 0,
      paragraph: 0,
      color: 'saffron',
      note: '',
      text: '',
    });
    expect(mergeHighlight([h('a', 0, 5), h('b', 5, 9)], h('c', 3, 5)).map((x) => x.id)).toEqual(['b', 'c']);
  });
});
