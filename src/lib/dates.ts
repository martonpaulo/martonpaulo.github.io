// Dates as the pages write them. UTC, so a day or a month never shifts with the build machine's zone.

/** "2026-12" as "Dec 2026", the form the résumé and LinkedIn use. */
export function shortMonth(yearMonth: string, locale: string): string {
  const [year, month] = yearMonth.split("-").map(Number);
  return new Intl.DateTimeFormat(locale, {
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(Date.UTC(year!, month! - 1)));
}

/** "2026-12-04" as "December 4, 2026". */
export function fullDate(isoDate: string, locale: string): string {
  const [year, month, day] = isoDate.split("-").map(Number);
  return new Intl.DateTimeFormat(locale, { dateStyle: "long", timeZone: "UTC" }).format(
    new Date(Date.UTC(year!, month! - 1, day!)),
  );
}
