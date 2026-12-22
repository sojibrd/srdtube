/**
 * The limits a list can be cut to, and the two small list operations the
 * filtered tools share.
 *
 * A limit works on rows already loaded. The API cannot filter by
 * subscribers, views or likes, so "at least 1M" always means "of these rows".
 */

const THOUSAND = 1_000;
const MILLION = 1_000_000;
const BILLION = 1_000_000_000;

const oneToTen = (unit: number) =>
  Array.from({ length: 10 }, (_, index) => (index + 1) * unit);

/** The slider's stops: Any, then 1M to 10M. 0 means no limit. */
export const LIMITS = [0, ...oneToTen(MILLION)];

/**
 * Subscribers go on to 100M in steps of 10M. There are plenty of channels
 * between 10M and 100M, while none reach a billion.
 */
export const SUBSCRIBER_LIMITS = [
  ...LIMITS,
  ...Array.from({ length: 9 }, (_, index) => (index + 2) * 10 * MILLION),
];

/**
 * Views go on to 50M, 100M, 500M, 1B. Category likes stay at 1M to 10M.
 */
export const VIEW_LIMITS = [
  ...LIMITS,
  50 * MILLION,
  100 * MILLION,
  500 * MILLION,
  BILLION,
];

/** Search likes go from 100K to 1M in 100K steps, then 2M to 10M in 1M steps. */
export const LIKE_LIMITS = [
  0,
  ...oneToTen(100 * THOUSAND),
  ...oneToTen(MILLION).slice(1),
];

/**
 * The stops written out under the slider; all of them would not fit. 100M is
 * left out on purpose for views: on a phone it runs into 10M and reads
 * "10M100M".
 */
export const NAMED_LIMITS = new Set([
  0,
  5 * MILLION,
  10 * MILLION,
  BILLION,
]);

/** Like stops written out under the slider (indices 0, 5, 10, 14, 19). */
export const LIKE_NAMED_LIMITS = new Set([
  0,
  500 * THOUSAND,
  MILLION,
  5 * MILLION,
  10 * MILLION,
]);

/** Subscriber stops written out under the slider (indices 0, 5, 10, 14, 19). */
export const SUBSCRIBER_NAMED_LIMITS = new Set([
  0,
  5 * MILLION,
  10 * MILLION,
  50 * MILLION,
  100 * MILLION,
]);

export function formatLimit(limit: number): string {
  if (limit === 0) return "Any";
  if (limit >= BILLION) return `${limit / BILLION}B`;
  if (limit >= MILLION) return `${limit / MILLION}M`;
  return `${limit / THOUSAND}K`;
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
