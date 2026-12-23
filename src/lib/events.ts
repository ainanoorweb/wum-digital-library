import type { LibraryEvent } from '@/data/types';
import { addDays, skipWeekend } from './time';
/** Sample events are stored as offsets from today, moved off weekends, so the preview always has upcoming ones. */
export const eventDate = (e: Pick<LibraryEvent, 'inDays'>) => skipWeekend(addDays(new Date(), e.inDays));
