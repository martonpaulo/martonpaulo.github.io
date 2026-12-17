// What Leve shows around one meeting, minute by minute (#124). No DOM, so `node --test` loads this
// file directly. Minutes are counted from the start of the meeting: -5 is five minutes before it.

/** The meeting starts at 11:00 AM, in minutes of the day, and lasts half an hour. */
const STARTS_AT = 11 * 60;
export const LASTS = 30;
/** From this many minutes before, the menu bar counts. */
const NEAR = 15;
/** From one minute before until one after, the meeting covers the screen. */
const RING = 1;

const HOUR = 60;
const NOON = 12;

/** A time of the day, from minutes around the meeting's start: "11:00 AM". */
export function timeText(minute: number): string {
  const inDay = STARTS_AT + minute;
  const hour = Math.floor(inDay / HOUR);
  return `${hour % NOON || NOON}:${String(inDay % HOUR).padStart(2, "0")} ${hour < NOON ? "AM" : "PM"}`;
}

export type Moment = "free" | "near" | "ring" | "during" | "after";

/** The moment a minute is in. A meeting already answered never rings again. */
export function momentAt(minute: number, answered: boolean): Moment {
  if (minute < -NEAR) return "free";
  if (minute >= LASTS) return "after";
  if (Math.abs(minute) <= RING && !answered) return "ring";
  return minute < 0 ? "near" : "during";
}

/** Whether the meeting is still ahead by more than the ring, so it may ring again. */
export const isBeforeRing = (minute: number) => minute < -RING;
