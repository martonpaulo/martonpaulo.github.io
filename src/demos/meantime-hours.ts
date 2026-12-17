// The hours of two cities, with the browser's own time zones (#124). No DOM, so `node --test`
// loads this file directly.

export const HOURS_IN_DAY = 24;
/** The team's workday, in the team's own city. His is the same hours, wherever they fall. */
export const WORK_FROM = 9;
export const WORK_TO = 18;

const NOON = 12;

/** The hour of an instant in a time zone, 0 to 23. */
export function hourIn(instant: Date, timeZone: string): number {
  const hour = new Intl.DateTimeFormat("en-US", { timeZone, hour: "2-digit", hourCycle: "h23" });
  return Number(hour.format(instant));
}

/** How many hours later it is in `home` than in `away`, 0 to 23. */
export function hoursBetween(instant: Date, home: string, away: string): number {
  return (hourIn(instant, home) - hourIn(instant, away) + HOURS_IN_DAY) % HOURS_IN_DAY;
}

/** Whether an hour of the team's city is a working one. */
export const isWorkHour = (hour: number) => hour >= WORK_FROM && hour < WORK_TO;

/** An hour as a person says it: "6 PM", or the word for midnight. */
export function hourText(hour: number, midnight: string): string {
  const inDay = hour % HOURS_IN_DAY;
  if (inDay === 0) return midnight;
  return `${inDay % NOON || NOON} ${inDay < NOON ? "AM" : "PM"}`;
}
