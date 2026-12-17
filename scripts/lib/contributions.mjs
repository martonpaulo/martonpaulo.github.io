// What scripts/metrics.mjs reads of the contribution calendar. Apart from the script, so a test loads it.

/** How many months of the calendar the home page shows (owner, 2026-12-18). */
export const CONTRIBUTION_MONTHS = 10;

/** GitHub's level of a day, its position here: 0 is a day with none, 4 the busiest quarter. */
export const CONTRIBUTION_LEVELS = [
  "NONE",
  "FIRST_QUARTILE",
  "SECOND_QUARTILE",
  "THIRD_QUARTILE",
  "FOURTH_QUARTILE",
];

/**
 * The first day of the `months` months that end on `isoDate`: the day after the same date
 * `months` earlier, so 2026-12-18 and 10 give 2026-02-19. A date the earlier month lacks takes its
 * last day: 2026-12-31 and 10 give 2026-03-01.
 */
export function monthsBefore(isoDate, months) {
  const [year, month, day] = isoDate.split("-").map(Number);
  const start = new Date(Date.UTC(year, month - 1 - months, 1));
  const lastDay = new Date(Date.UTC(start.getUTCFullYear(), start.getUTCMonth() + 1, 0));
  start.setUTCDate(Math.min(day, lastDay.getUTCDate()) + 1);
  return start.toISOString().slice(0, 10);
}
