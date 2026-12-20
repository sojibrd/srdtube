/**
 * The limits a list can be cut to, and the two small list operations the
 * filtered tools share.
 *
 * A limit works on rows already loaded. The API cannot filter by
 * subscribers, views or likes, so "at least 1M" always means "of these rows".
 */

/** The slider's stops. 0 means no limit. */
export const LIMITS = [0, 1_000_000, 2_000_000, 3_000_000];

export const formatLimit = (limit: number) =>
  limit === 0 ? "Any" : `${limit / 1_000_000}M`;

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
