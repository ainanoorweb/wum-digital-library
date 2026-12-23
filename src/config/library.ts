/** Everything the library team is likely to change without touching a component. */
export const library = {
  name: 'WUM Digital Library',
  university: 'The Women University Multan',
  timeZone: 'Asia/Karachi',
  /** Minutes after midnight, Karachi time. Days: 0 = Sunday. */
  timetable: {
    days: [1, 2, 3, 4, 5],
    open: 8 * 60,
    close: 16 * 60,
    breakStart: 13 * 60 + 30,
    breakEnd: 14 * 60 + 30,
  },
  /**
   * Campus IP ranges (CIDR), used by the Remote Access Hub. SAMPLE values from the ranges reserved for
   * documentation: replace with the real ones from university IT.
   */
  campusIpRanges: ['203.0.113.0/24', '198.51.100.0/25'],
  /**
   * Same-origin endpoint returning the visitor's address as plain text. Left empty in the preview, because a static
   * site cannot see it and we do not send visitors to a third-party lookup service.
   */
  ipLookupUrl: '',
  /** SAMPLE policy values, to be confirmed by the library. */
  loanDays: 14,
  maxRenewals: 2,
  finePerDay: 5,
  borrowLimit: { BS: 3, MPhil: 5, PhD: 5, Faculty: 10, Library: 10 },
} as const;

/** Floors, seats and shelves are SAMPLE figures until the library supplies its floor plans. */
export const floors = [
  { id: 'katchery-0', campus: 'katchery', level: 0, seats: 64 },
  { id: 'katchery-1', campus: 'katchery', level: 1, seats: 48 },
  { id: 'mattital-0', campus: 'mattital', level: 0, seats: 80 },
  { id: 'mattital-1', campus: 'mattital', level: 1, seats: 56 },
] as const;

export const rooms = [
  { id: 'cabin-1', kind: 'cabin', campus: 'katchery', seats: 1 },
  { id: 'cabin-2', kind: 'cabin', campus: 'katchery', seats: 1 },
  { id: 'cabin-3', kind: 'cabin', campus: 'mattital', seats: 1 },
  { id: 'group-1', kind: 'group', campus: 'katchery', seats: 6 },
  { id: 'group-2', kind: 'group', campus: 'mattital', seats: 8 },
] as const;

export const slots = ['08:00', '09:30', '11:00', '12:30', '14:30'] as const;

/** "The Women University Multan Anthem" on the university's official YouTube channel. */
export const anthemVideoId = 'X07NBZc3PRQ';
