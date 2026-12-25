import type { Lang } from "../i18n/translate";
/**
 * Format milliseconds to "Xh Ym" display format
 */
export function formatDuration(ms: number): string {
  const hours = Math.floor(ms / (1000 * 60 * 60));
  const minutes = Math.floor((ms % (1000 * 60 * 60)) / (1000 * 60));

  if (hours === 0) return `${minutes}m`;
  if (minutes === 0) return `${hours}h`;
  return `${hours}h ${minutes}m`;
}

/**
 * Format milliseconds to timer display "HH:MM:SS"
 */
export function formatTimerDisplay(ms: number): string {
  const hours = Math.floor(ms / (1000 * 60 * 60));
  const minutes = Math.floor((ms % (1000 * 60 * 60)) / (1000 * 60));
  const seconds = Math.floor((ms % (1000 * 60)) / 1000);

  return `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}

/**
 * Get the start of day timestamp for a given date
 */
export function getStartOfDay(date: Date = new Date()): number {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  return d.getTime();
}

/**
 * Get the start and end timestamps for a given month
 */
export function getMonthRange(
  year: number,
  month: number
): { start: number; end: number } {
  const start = new Date(year, month - 1, 1).getTime();
  const end = new Date(year, month, 0, 23, 59, 59, 999).getTime();
  return { start, end };
}

/**
 * Format a date to a short display string (e.g., "Jan 15")
 */
export function formatShortDate(timestamp: number, lang: Lang): string {
  return new Date(timestamp).toLocaleDateString(lang, {
    month: "short",
    day: "numeric",
  });
}

/**
 * Get the month name and year (e.g., "January 2025")
 */
export function formatMonthYear(year: number, month: number, lang: Lang): string {
  return new Date(year, month - 1, 1).toLocaleDateString(lang, {
    month: "long",
    year: "numeric",
  });
}

/**
 * Parse hours and minutes from milliseconds
 */
export function parseHoursMinutes(ms: number): { hours: number; minutes: number } {
  const hours = Math.floor(ms / (1000 * 60 * 60));
  const minutes = Math.floor((ms % (1000 * 60 * 60)) / (1000 * 60));
  return { hours, minutes };
}
