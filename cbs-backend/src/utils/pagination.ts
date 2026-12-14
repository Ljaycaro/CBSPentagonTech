import { HttpError } from "./http-error";

/**
 * Parses `page` / `limit` query params into safe integers.
 * Non-numeric input falls back to the defaults instead of producing NaN.
 */
export function parsePage(
  q: { page?: unknown; limit?: unknown } | undefined,
  { defaultLimit = 20, maxLimit = 100 }: { defaultLimit?: number; maxLimit?: number } = {}
) {
  const page = Math.max(1, parseInt(String(q?.page ?? ""), 10) || 1);
  const limit = Math.min(maxLimit, Math.max(1, parseInt(String(q?.limit ?? ""), 10) || defaultLimit));
  return { page, limit, offset: (page - 1) * limit };
}

const MONTH_PATTERN = /^\d{4}-(0[1-9]|1[0-2])$/;
const DATE_PATTERN = /^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/;

/** Validates an optional `YYYY-MM` query param. */
export function parseMonth(raw: unknown): string | undefined {
  if (raw === undefined || raw === null || raw === "") return undefined;
  const month = String(raw).trim();
  if (!MONTH_PATTERN.test(month)) throw new HttpError(400, "Invalid month. Use YYYY-MM.");
  return month;
}

/** Validates an optional `YYYY-MM-DD` query param. */
export function parseDate(raw: unknown): string | undefined {
  if (raw === undefined || raw === null || raw === "") return undefined;
  const date = String(raw).trim();
  if (!DATE_PATTERN.test(date)) throw new HttpError(400, "Invalid date. Use YYYY-MM-DD.");
  return date;
}
