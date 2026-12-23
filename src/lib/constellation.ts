import type { Book, Subject } from '@/data/types';
import { hash, seeded } from './kashi';

export interface Star<P> {
  book: Book;
  at: P;
}
export interface Group<P> {
  subject: Subject;
  center: P;
  stars: Star<P>[];
  lines: [number, number][];
}

/** Joins the stars of one subject by nearest neighbour (a minimum spanning tree). */
function connect(dist: (a: number, b: number) => number, n: number): [number, number][] {
  const inTree = [0];
  const lines: [number, number][] = [];
  while (inTree.length < n) {
    let best: [number, number, number] = [0, 0, Infinity];
    for (const a of inTree)
      for (let b = 0; b < n; b++)
        if (!inTree.includes(b)) {
          const d = dist(a, b);
          if (d < best[2]) best = [a, b, d];
        }
    if (best[2] === Infinity) break;
    lines.push([best[0], best[1]]);
    inTree.push(best[1]);
  }
  return lines;
}
export type V2 = [number, number];
export type V3 = [number, number, number];
export const SKY = { w: 1200, h: 660 };

export function sky2d(subjects: Subject[], books: Book[]): Group<V2>[] {
  return subjects.map((subject, i) => {
    const r = seeded(hash(subject.id));
    const center: V2 = [
      100 + (i % 6) * 200 + (Math.floor(i / 6) % 2 ? 22 : -22),
      105 + Math.floor(i / 6) * 215 + (i % 2 ? 26 : -20),
    ];
    const mine = books.filter((b) => b.subject === subject.id);
    const stars = mine.map((book, k) => {
      const a = k * 2.39996 + r();
      const d = 14 + 58 * Math.sqrt((k + 0.4) / mine.length);
      return { book, at: [center[0] + Math.cos(a) * d * 1.12, center[1] + Math.sin(a) * d * 0.86] as V2 };
    });
    return {
      subject,
      center,
      stars,
      lines: connect(
        (a, b) => Math.hypot(stars[a].at[0] - stars[b].at[0], stars[a].at[1] - stars[b].at[1]),
        stars.length,
      ),
    };
  });
}
export function sky3d(subjects: Subject[], books: Book[]): Group<V3>[] {
  return subjects.map((subject, i) => {
    const r = seeded(hash(subject.id));
    // Subjects sit evenly on a sphere (Fibonacci lattice).
    const y = 1 - (2 * (i + 0.5)) / subjects.length;
    const ring = Math.sqrt(1 - y * y);
    const a = i * 2.39996;
    const R = 11;
    const center: V3 = [Math.cos(a) * ring * R, y * R * 0.8, Math.sin(a) * ring * R];
    const stars = books
      .filter((b) => b.subject === subject.id)
      .map((book) => ({ book, at: center.map((c) => c + (r() - 0.5) * 4.4) as V3 }));
    const d = (p: V3, q: V3) => Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]);
    return { subject, center, stars, lines: connect((m, n) => d(stars[m].at, stars[n].at), stars.length) };
  });
}
