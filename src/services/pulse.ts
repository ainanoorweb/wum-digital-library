import { floors, library } from '@/config/library';
import { libraryClock } from '@/lib/time';

export type OpenState = 'open' | 'break' | 'closed';
export interface FloorPulse {
  id: string;
  campus: 'katchery' | 'mattital';
  level: number;
  seats: number;
  taken: number;
  mood: 'quiet' | 'steady' | 'busy';
}
export interface Pulse {
  state: OpenState;
  /** Minutes until the state next changes; null when that is on another day. */
  changesIn: number | null;
  floors: FloorPulse[];
}

export function openState(now: Date): Pick<Pulse, 'state' | 'changesIn'> {
  const { day, minutes } = libraryClock(now);
  const t = library.timetable;
  if (!(t.days as readonly number[]).includes(day)) return { state: 'closed', changesIn: null };
  if (minutes < t.open) return { state: 'closed', changesIn: t.open - minutes };
  if (minutes >= t.close) return { state: 'closed', changesIn: null };
  if (minutes >= t.breakStart && minutes < t.breakEnd)
    return { state: 'break', changesIn: t.breakEnd - minutes };
  return { state: 'open', changesIn: (minutes < t.breakStart ? t.breakStart : t.close) - minutes };
}

/**
 * SIMULATED occupancy: a pure function of the time, so every visitor sees the same number. To go live, implement
 * PulseSource with seat sensors or desk check-ins and pass it to setPulseSource.
 */
export function simulatedOccupancy(now: Date, floorIndex: number): number {
  const { state } = openState(now);
  if (state === 'closed') return 0;
  const { minutes, day } = libraryClock(now);
  const peak = (at: number, width: number) => Math.exp(-(((minutes - at) / width) ** 2));
  const base = 0.18 + 0.62 * peak(11 * 60 + 15, 95) + 0.42 * peak(15 * 60, 50);
  const ripple = 0.06 * Math.sin(minutes / 7 + floorIndex * 1.9 + day);
  const share = Math.min(0.97, Math.max(0.05, (base + ripple) * [1, 0.82, 0.92, 0.7][floorIndex % 4]));
  return state === 'break' ? share * 0.35 : share;
}

export interface PulseSource {
  read(now: Date): Promise<Pulse>;
}
export const simulatedSource: PulseSource = {
  read: async (now) => ({
    ...openState(now),
    floors: floors.map((f, i) => {
      const share = simulatedOccupancy(now, i);
      return {
        ...f,
        taken: Math.round(share * f.seats),
        mood: share < 0.4 ? 'quiet' : share < 0.72 ? 'steady' : 'busy',
      };
    }),
  }),
};
let source = simulatedSource;
export const setPulseSource = (s: PulseSource) => void (source = s);
export const getPulse = (now = new Date()) => source.read(now);
