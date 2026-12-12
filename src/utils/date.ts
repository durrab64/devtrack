import {
  differenceInCalendarDays,
  format,
  isBefore,
  isSameDay,
  isToday,
  isTomorrow,
  isValid,
  parse,
  parseISO,
  startOfDay,
} from 'date-fns';

/**
 * Date helpers.
 *
 * Dates in LocalStorage are stored either as date-only strings (`YYYY-MM-DD`,
 * for due dates) or full ISO timestamps (for created/completed moments).
 * All display formatting goes through these helpers.
 */

export function getTodayString(): string {
  return format(new Date(), 'yyyy-MM-dd');
}

export function parseDateOnly(value: string | null): Date | null {
  if (!value) {
    return null;
  }
  const date = parseISO(value);
  return isValid(date) ? date : null;
}

export function formatDate(
  value: string | null,
  pattern = 'MMM d, yyyy',
): string {
  const date = parseDateOnly(value);
  return date === null ? '—' : format(date, pattern);
}

export function formatTimestamp(
  value: string | null,
  pattern = 'MMM d, yyyy',
): string {
  if (!value) {
    return '—';
  }
  const date = parseISO(value);
  return isValid(date) ? format(date, pattern) : '—';
}

export function formatTime(value: string | null): string {
  if (!value) {
    return '';
  }
  const parsed = parse(value, 'HH:mm', new Date());
  return isValid(parsed) ? format(parsed, 'h:mm a') : value;
}

export function isDateToday(value: string | null): boolean {
  const date = parseDateOnly(value);
  return date !== null && isToday(date);
}

export function isDateOverdue(value: string | null): boolean {
  const date = parseDateOnly(value);
  return date !== null && isBefore(date, startOfDay(new Date()));
}

/** A short, friendly label such as Today, Tomorrow or "3 days overdue". */
export function getDueDateLabel(value: string | null): string {
  const date = parseDateOnly(value);
  if (date === null) {
    return 'No due date';
  }

  if (isToday(date)) {
    return 'Today';
  }
  if (isTomorrow(date)) {
    return 'Tomorrow';
  }

  const days = differenceInCalendarDays(date, startOfDay(new Date()));

  if (days === -1) {
    return 'Yesterday';
  }
  if (days < -1) {
    return `${Math.abs(days)} days overdue`;
  }
  if (days > 1 && days < 7) {
    return format(date, 'EEEE');
  }
  if (date.getFullYear() !== new Date().getFullYear()) {
    return format(date, 'MMM d, yyyy');
  }
  return format(date, 'MMM d');
}

/** Used by the activity feed: "Today", "Yesterday" or a short date. */
export function getRelativeDayLabel(value: string | null): string {
  if (!value) {
    return '—';
  }
  const date = parseISO(value);
  if (!isValid(date)) {
    return '—';
  }
  if (isToday(date)) {
    return 'Today';
  }
  const days = differenceInCalendarDays(date, startOfDay(new Date()));
  if (days === -1) {
    return 'Yesterday';
  }
  return format(date, 'MMM d, yyyy');
}

export function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) {
    return 'Good morning';
  }
  if (hour < 18) {
    return 'Good afternoon';
  }
  return 'Good evening';
}

/** Inclusive check for a 7-day chart: is the timestamp on this day? */
export function timestampIsOnDay(
  timestamp: string | null,
  day: Date,
): boolean {
  if (!timestamp) {
    return false;
  }
  const date = parseISO(timestamp);
  return isValid(date) && isSameDay(date, day);
}
