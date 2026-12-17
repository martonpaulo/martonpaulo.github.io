// The contribution calendar of the home page, laid out as GitHub draws it: one column a week from
// Sunday, one row a weekday. No runtime imports, so `node --test` loads this file directly.

const DAY_MS = 24 * 60 * 60 * 1000;
const DAYS_IN_WEEK = 7;
/** GitHub's busiest level: a day is 0 for none, then 1 to this for its four quarters. */
export const TOP_LEVEL = 4;
/** Every level, none first, as the scale under the calendar shows them. */
export const LEVELS = Array.from({ length: TOP_LEVEL + 1 }, (_, level) => level);
/** Any Sunday: the weekday names count from it. */
const A_SUNDAY = "2026-01-04";
/** A month whose column is closer than this to the next one gets no name, so two never touch. */
const LABEL_WEEKS = 3;

export interface ContributionDay {
  date: string;
  count: number;
  /** GitHub's level, 0 for none to 4 for its busiest quarter. */
  level: number;
}

export interface ContributionWeeks {
  /** Empty cells before the first day, so it falls on its weekday's row. */
  blanks: number;
  days: ContributionDay[];
  /** How many columns the calendar takes. */
  weeks: number;
  /** Each month's name over the column of its first day, from 1. */
  months: { name: string; column: number }[];
}

const utc = (isoDate: string) => new Date(`${isoDate}T00:00:00Z`);

/** The days from `from`, placed in weeks, and the months named over them. */
export function contributionWeeks(
  from: string,
  counts: readonly number[],
  levels: readonly number[],
  locale: string,
): ContributionWeeks {
  const start = utc(from);
  const blanks = start.getUTCDay();
  const days = counts.map((count, index) => ({
    date: new Date(start.getTime() + index * DAY_MS).toISOString().slice(0, 10),
    count,
    level: levels[index] ?? 0,
  }));
  const monthName = new Intl.DateTimeFormat(locale, { month: "short", timeZone: "UTC" });
  const firsts = days
    .map((day, index) => ({ day, column: Math.floor((blanks + index) / DAYS_IN_WEEK) + 1 }))
    .filter(({ day }, index) => index === 0 || day.date.endsWith("-01"));
  const months = firsts
    .filter(({ column }, index) => {
      const next = firsts[index + 1];
      return !next || next.column - column >= LABEL_WEEKS;
    })
    .map(({ day, column }) => ({ name: monthName.format(utc(day.date)), column }));
  return { blanks, days, weeks: Math.ceil((blanks + days.length) / DAYS_IN_WEEK), months };
}

/** The weekday names GitHub writes beside its rows, Monday, Wednesday and Friday; the others are empty. */
export function weekdayNames(locale: string): string[] {
  const name = new Intl.DateTimeFormat(locale, { weekday: "short", timeZone: "UTC" });
  const sunday = utc(A_SUNDAY).getTime();
  return Array.from({ length: DAYS_IN_WEEK }, (_, index) =>
    index % 2 === 1 ? name.format(new Date(sunday + index * DAY_MS)) : "",
  );
}
