import { library } from '@/config/library';
import { getSubjects } from './catalogue';
import { simulatedOccupancy } from './pulse';

/** SAMPLE analytics for the admin charts. Replace with counts from the library system. */
export async function getAnalytics() {
  const subjects = await getSubjects();
  const loansPerMonth = [212, 248, 305, 341, 298, 186, 94, 121, 276, 362, 389, 327];
  const topSubjects = ['cs', 'english', 'psychology', 'urdu', 'education', 'chemistry', 'finearts'].map(
    (id, i) => ({
      subject: subjects.find((s) => s.id === id)!,
      loans: [486, 431, 377, 352, 298, 241, 187][i],
    }),
  );
  const t = library.timetable;
  const hours = Array.from({ length: (t.close - t.open) / 60 }, (_, i) => {
    const hour = t.open / 60 + i;
    // Average weekday: a fixed Wednesday, half past the hour, Karachi time (UTC+5).
    const at = new Date(Date.UTC(2026, 0, 7, hour - 5, 15));
    return { hour, share: [0, 1, 2, 3].reduce((n, f) => n + simulatedOccupancy(at, f), 0) / 4 };
  });
  return { loansPerMonth, topSubjects, hours };
}
