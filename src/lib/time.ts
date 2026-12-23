import { library } from '@/config/library';
import type { Lang } from '@/data/types';

const DAY = 86_400_000;
const WEEK = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

/** Weekday and minutes after midnight on the library's clock, whatever the visitor's own time zone. */
export function libraryClock(now: Date) {
  const p = Object.fromEntries(
    new Intl.DateTimeFormat('en-US', {
      timeZone: library.timeZone,
      weekday: 'short',
      hour: '2-digit',
      minute: '2-digit',
      hourCycle: 'h23',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    })
      .formatToParts(now)
      .map((x) => [x.type, x.value]),
  );
  return {
    day: WEEK.indexOf(p.weekday),
    minutes: Number(p.hour) * 60 + Number(p.minute),
    date: `${p.year}-${p.month}-${p.day}`,
  };
}
export const addDays = (d: Date, n: number) => new Date(d.getTime() + n * DAY);
export const isoDay = (d: Date) => libraryClock(d).date;
/** Whole library days from now until the given instant; negative when past. */
export const daysUntil = (iso: string, now = new Date()) =>
  Math.round((Date.parse(isoDay(new Date(iso))) - Date.parse(isoDay(now))) / DAY);
export const skipWeekend = (d: Date) => {
  const { day } = libraryClock(d);
  return day === 6 ? addDays(d, 2) : day === 0 ? addDays(d, 1) : d;
};
export const formatDate = (
  d: Date | string,
  lang: Lang,
  opts: Intl.DateTimeFormatOptions = { day: 'numeric', month: 'short', year: 'numeric' },
) =>
  new Intl.DateTimeFormat(lang === 'ur' ? 'ur-PK-u-nu-latn' : 'en-GB', {
    timeZone: library.timeZone,
    ...opts,
  }).format(new Date(d));
export const formatNumber = (n: number) => new Intl.NumberFormat('en-PK').format(n);
