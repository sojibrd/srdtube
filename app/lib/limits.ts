/**
 * The limits a list can be cut to, and the two small list operations the
 * filtered tools share.
 *
 * A limit works on rows already loaded. The API cannot filter by
 * subscribers, views or likes, so "at least 1M" always means "of these rows".
 */

const MILLION = 1_000_000;
const BILLION = 1_000_000_000;

const oneToTen = (unit: number) =>
  Array.from({ length: 10 }, (_, index) => (index + 1) * unit);

/** The slider's stops: Any, then 1M to 10M. 0 means no limit. */
export const LIMITS = [0, ...oneToTen(MILLION)];

/**
 * Views go on to 1B–10B. Subscribers and likes do not: no channel and no
 * video is anywhere near a billion, so those stops could only empty the table.
 */
export const VIEW_LIMITS = [...LIMITS, ...oneToTen(BILLION)];

export function formatLimit(limit: number): string {
  if (limit === 0) return "Any";
  return limit >= BILLION ? `${limit / BILLION}B` : `${limit / MILLION}M`;
}

/**
 * Does a count reach the limit? A hidden count is unknown, so it passes only
 * when there is no limit to reach.
 */
export function reaches(count: number | null, limit: number): boolean {
  return limit === 0 || (count !== null && count >= limit);
}

/** Search pages overlap now and then; keep the first of each. */
export function uniqueBy<T>(rows: T[], key: (row: T) => string): T[] {
  const seen = new Set<string>();
  return rows.filter((row) => {
    const id = key(row);
    if (seen.has(id)) return false;
    seen.add(id);
    return true;
  });
}
