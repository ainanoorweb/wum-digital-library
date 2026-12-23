import type { Campus } from '@/data/types';

export interface Shelf {
  id: string;
  campus: Campus;
  level: 0 | 1;
  from: number;
  to: number;
  x: number;
  y: number;
  w: number;
  h: number;
}
export interface Point {
  x: number;
  y: number;
}
export const PLAN = { w: 640, h: 400 };
const BAY = { w: 44, h: 104 };
const TOP = 48;
const BOTTOM = 220;
/** The aisle that runs between the two rows of shelves. */
const AISLE = 186;

/** Each library's own geometry: Mattital is a mirror image with its entrance on the left. SAMPLE plans. */
export const plan: Record<
  Campus,
  {
    entrance: Point;
    stairs: Point;
    firstBay: number;
    step: number;
    reading: { x: number; y: number; w: number; h: number };
  }
> = {
  katchery: {
    entrance: { x: 90, y: 392 },
    stairs: { x: 90, y: 60 },
    firstBay: 170,
    step: 62,
    reading: { x: 500, y: 48, w: 112, h: 276 },
  },
  mattital: {
    entrance: { x: 550, y: 392 },
    stairs: { x: 550, y: 60 },
    firstBay: 178,
    step: 62,
    reading: { x: 28, y: 48, w: 112, h: 276 },
  },
};

/** Twenty shelves per campus, 50 Dewey numbers each: 000-499 on the ground floor, 500-999 upstairs. */
export const shelves: Shelf[] = (['katchery', 'mattital'] as const).flatMap((campus) =>
  Array.from({ length: 20 }, (_, i) => {
    const level = (i < 10 ? 0 : 1) as 0 | 1;
    const slot = i % 10;
    const col = campus === 'katchery' ? slot % 5 : 4 - (slot % 5);
    return {
      id: `${campus === 'katchery' ? 'K' : 'M'}${String(i + 1).padStart(2, '0')}`,
      campus,
      level,
      from: i * 50,
      to: i * 50 + 49,
      x: plan[campus].firstBay + col * plan[campus].step,
      y: slot < 5 ? TOP : BOTTOM,
      ...BAY,
    };
  }),
);

export function locateShelf(callNumber: string, campus: Campus): Shelf | null {
  const m = callNumber.trim().match(/^(\d{1,3})(?:\.\d+)?/);
  if (!m) return null;
  const n = Number(m[1]);
  return shelves.find((s) => s.campus === campus && n >= s.from && n <= s.to) ?? null;
}

/** Walk from the entrance (or the stairs, upstairs) along the aisle to the face of the shelf. */
export function pathToShelf(shelf: Shelf): Point[] {
  const { entrance, stairs } = plan[shelf.campus];
  const start = shelf.level === 0 ? entrance : stairs;
  const x = shelf.x + shelf.w / 2;
  return [
    start,
    { x: start.x, y: AISLE },
    { x, y: AISLE },
    { x, y: shelf.y === TOP ? TOP + BAY.h + 4 : BOTTOM - 4 },
  ];
}
