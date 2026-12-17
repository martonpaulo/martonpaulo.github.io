import { meantime as words } from "../../db/demos.json";
import { fill } from "../lib/copy";
import { choose, mount, part, parts } from "./dom";
import {
  HOURS_IN_DAY,
  hourIn,
  hoursBetween,
  hourText,
  isWorkHour,
  WORK_FROM,
  WORK_TO,
} from "./meantime-hours";

const MINUTE_MS = 60_000;
/** The slider starts from the last quarter of an hour, so a moved clock shows a round time. */
const QUARTER_MS = 15 * MINUTE_MS;
/** The clocks show minutes, so a look four times a minute is never late by much. */
const REFRESH_MS = MINUTE_MS / 4;

mount("meantime", (root) => {
  const teams = parts(root, "team");
  const slider = part<HTMLInputElement>(root, "slider");
  const now = part<HTMLButtonElement>(root, "now");
  let team = words.teams[0]!;

  const drawClock = (name: string, timeZone: string, at: Date) => {
    const clock = part(root, name);
    const write = (options: Intl.DateTimeFormatOptions) =>
      new Intl.DateTimeFormat("en-US", { timeZone, ...options }).format(at);
    part(clock, "time").textContent = write({ hour: "numeric", minute: "2-digit" });
    part(clock, "weekday").textContent = write({ weekday: "long" });
    const hour = hourIn(at, timeZone);
    for (const [index, cell] of parts(clock, "hour").entries()) {
      cell.classList.toggle("is-now", index === hour);
    }
  };

  const draw = () => {
    const moved = Number(slider.value);
    const at = moved
      ? new Date(Math.floor(Date.now() / QUARTER_MS) * QUARTER_MS + moved * MINUTE_MS)
      : new Date();
    drawClock("theirs", team.zone, at);
    drawClock("mine", words.home.zone, at);
    part(root, "status").textContent = isWorkHour(hourIn(at, team.zone))
      ? words.working
      : words.off;
    now.disabled = moved === 0;
  };

  const pick = (index: number) => {
    team = words.teams[index]!;
    const gap = hoursBetween(new Date(), words.home.zone, team.zone);
    const say = (hour: number) => hourText(hour, words.midnight);
    part(root, "hours").textContent = fill(words.hours, {
      city: team.city,
      from: say(WORK_FROM),
      to: say(WORK_TO),
      localFrom: say(WORK_FROM + gap),
      localTo: say(WORK_TO + gap),
    });
    for (const [name, title, shift] of [
      ["theirs", fill(words.teamClock, { city: team.city }), 0],
      ["mine", fill(words.myClock, { city: words.home.city }), gap],
    ] as const) {
      const clock = part(root, name);
      part(clock, "title").textContent = title;
      for (const [hour, cell] of parts(clock, "hour").entries()) {
        cell.classList.toggle("is-work", isWorkHour((hour - shift + HOURS_IN_DAY) % HOURS_IN_DAY));
      }
    }
    draw();
  };

  for (const [index, button] of teams.entries()) {
    button.addEventListener("click", () => {
      choose(teams, button);
      pick(index);
    });
  }
  slider.addEventListener("input", draw);
  now.addEventListener("click", () => {
    slider.value = "0";
    draw();
    slider.focus();
  });
  pick(0);
  setInterval(draw, REFRESH_MS);
});
