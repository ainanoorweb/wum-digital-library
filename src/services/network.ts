import { library } from '@/config/library';
import { ipInRanges, isIpv4 } from '@/lib/network';

export type Place = 'campus' | 'away' | 'unknown';
/** Compares the visitor's address with the campus ranges in src/config/library.ts, when an address is available. */
export async function detectPlace(): Promise<{ place: Place; ip: string | null }> {
  if (!library.ipLookupUrl) return { place: 'unknown', ip: null };
  try {
    const ip = (await (await fetch(library.ipLookupUrl)).text()).trim();
    return { place: isIpv4(ip) ? placeOf(ip) : 'unknown', ip };
  } catch {
    return { place: 'unknown', ip: null };
  }
}
export const placeOf = (ip: string): Place => (ipInRanges(ip, library.campusIpRanges) ? 'campus' : 'away');
