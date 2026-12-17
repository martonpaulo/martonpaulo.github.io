import { leve as words } from "../../db/demos.json";
import { fill } from "../lib/copy";
import { mount, part, parts } from "./dom";
import { isBeforeRing, LASTS, momentAt, timeText } from "./meeting";

mount("leve", (root) => {
  const slider = part<HTMLInputElement>(root, "minute");
  const start = timeText(0);
  let answered = false;

  const menuBar = (minute: number): string => {
    const moment = momentAt(minute, answered);
    if (moment === "free") return fill(words.freeUntil, { time: start });
    if (moment === "after") return words.nothing;
    return minute < 0
      ? fill(words.startsIn, { minutes: -minute })
      : fill(words.endsIn, { minutes: LASTS - minute });
  };
  const draw = () => {
    const minute = Number(slider.value);
    if (isBeforeRing(minute)) answered = false;
    const moment = momentAt(minute, answered);
    const time = timeText(minute);
    slider.setAttribute("aria-valuetext", time);
    part(root, "clock").textContent = time;
    part(root, "next").textContent = menuBar(minute);
    part(root, "document").hidden = moment === "ring";
    part(root, "ring").hidden = moment !== "ring";
    part(root, "countdown").textContent = minute < 0 ? words.oneMinute : words.now;
    part(root, "says").textContent = words.says[moment];
  };

  part(root, "range").textContent = fill(words.range, { from: start, to: timeText(LASTS) });
  for (const button of parts(root, "answer")) {
    button.addEventListener("click", () => {
      answered = true;
      draw();
      slider.focus();
    });
  }
  slider.addEventListener("input", draw);
  draw();
});
