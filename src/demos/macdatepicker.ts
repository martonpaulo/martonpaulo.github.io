import { macdatepicker as words } from "../../db/demos.json";
import { element, mount, part } from "./dom";

/** Six weeks, so every month has the same height and nothing under the calendar moves. */
const DAYS_SHOWN = 42;

const monthStart = (date: Date, shift = 0) =>
  new Date(date.getFullYear(), date.getMonth() + shift, 1);
const sameDay = (a: Date, b: Date) => a.toDateString() === b.toDateString();
const write = (date: Date, options: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat("en-US", options).format(date);

mount("macdatepicker", (root) => {
  const today = new Date();
  let chosen = today;
  let month = monthStart(today);

  /** The days the grid shows, from the Sunday on or before the first of the month. */
  const days = () =>
    Array.from(
      { length: DAYS_SHOWN },
      (_, index) => new Date(month.getFullYear(), month.getMonth(), 1 - month.getDay() + index),
    );
  const look = (day: Date) =>
    [
      day.getMonth() !== month.getMonth() && "is-outside",
      sameDay(day, today) && "is-today",
      sameDay(day, chosen) && "is-chosen",
    ]
      .filter(Boolean)
      .join(" ");
  const weekdays = () =>
    words.weekdays.map((name) => element("span", { class: "is-outside" }, name));
  const plainDay = (day: Date) => element("span", { class: look(day) }, String(day.getDate()));

  const drawSystem = () => {
    const title = write(month, { month: "short", year: "numeric" });
    part(root, "system").replaceChildren(
      element(
        "div",
        { class: "picker__head" },
        element("b", {}, title),
        element("span", {}, "◀ ● ▶"),
      ),
      element("div", { class: "picker__days" }, ...weekdays(), ...days().map(plainDay)),
    );
  };

  const drawNew = (focus?: string) => {
    const step = (name: "previous" | "today" | "next", sign: string, target: () => Date) => {
      const button = element(
        "button",
        { type: "button", "aria-label": words[name], "data-focus": name },
        sign,
      );
      button.addEventListener("click", () => {
        month = target();
        draw(name);
      });
      return button;
    };
    const dayButton = (day: Date) => {
      const name = day.toDateString();
      const button = element(
        "button",
        {
          type: "button",
          class: look(day),
          "aria-pressed": `${sameDay(day, chosen)}`,
          "aria-label": write(day, { dateStyle: "full" }),
          "data-focus": name,
        },
        String(day.getDate()),
      );
      button.addEventListener("click", () => {
        chosen = day;
        draw(name);
      });
      return button;
    };
    const picker = part(root, "new");
    picker.replaceChildren(
      element(
        "div",
        { class: "picker__head" },
        element("b", { "aria-live": "polite" }, write(month, { month: "long", year: "numeric" })),
        element(
          "span",
          {},
          step("previous", "‹", () => monthStart(month, -1)),
          step("today", "●", () => monthStart(today)),
          step("next", "›", () => monthStart(month, 1)),
        ),
      ),
      element(
        "div",
        { class: "picker__days" },
        ...weekdays(),
        ...days().map((day) =>
          day.getMonth() === month.getMonth() ? dayButton(day) : plainDay(day),
        ),
      ),
    );
    if (focus) picker.querySelector<HTMLElement>(`[data-focus="${focus}"]`)?.focus();
  };

  const draw = (focus?: string) => {
    drawSystem();
    drawNew(focus);
  };
  draw();
});
