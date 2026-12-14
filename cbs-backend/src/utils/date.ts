/**
 * Date helpers that use the server's *local* calendar day.
 *
 * `new Date().toISOString().slice(0, 10)` returns the UTC date, which is the
 * previous day between 00:00 and 08:00 in the Philippines (UTC+8). Use these
 * helpers instead whenever "today" or a calendar date is needed.
 */

const pad = (n: number) => String(n).padStart(2, "0");

/** Formats a Date as YYYY-MM-DD using local time. */
export function toLocalDateString(d: Date): string {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

/** Today's date (YYYY-MM-DD) in local time. */
export function todayLocal(): string {
  return toLocalDateString(new Date());
}

/** Current local time as HH:mm:00. */
export function nowLocalTime(): string {
  const d = new Date();
  return `${pad(d.getHours())}:${pad(d.getMinutes())}:00`;
}

/**
 * Normalizes a DATE value coming from the database to YYYY-MM-DD.
 * (db.ts configures mysql2 to return DATE columns as strings, but this keeps
 * callers safe if a Date object slips through.)
 */
export function toDateKey(value: unknown): string {
  if (value instanceof Date) return toLocalDateString(value);
  return String(value ?? "").slice(0, 10);
}

/** Adds `days` to a YYYY-MM-DD string, returning YYYY-MM-DD. */
export function addDays(date: string, days: number): string {
  const [y, m, d] = date.split("-").map(Number);
  return toLocalDateString(new Date(y, m - 1, d + days));
}
