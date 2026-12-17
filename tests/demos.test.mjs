// What the small versions compute (#124). How each one answers a click is scripts/demos-check.mjs.
import assert from "node:assert/strict";
import { test } from "node:test";

import { hoursBetween, hourText, isWorkHour } from "../src/demos/meantime-hours.ts";
import { momentAt, timeText } from "../src/demos/meeting.ts";
import { circleAt, cleanShape } from "../src/demos/shapes.ts";
import { FORMATS, fromText, TableProblem, toText } from "../src/demos/table-text.ts";

const TABLE = [
  ["City", "Note"],
  ["Recife", 'warm, "old"'],
  ["Madrid", "a | b"],
];

test("a table survives every format, with commas, quotes and bars inside", () => {
  for (const format of FORMATS) {
    assert.deepEqual(fromText(toText(TABLE, format), format), TABLE, format);
  }
});

test("a text that is no table says so instead of emptying the grid", () => {
  assert.throws(() => fromText("[{", "JSON"), TableProblem);
  assert.throws(() => fromText("no table here", "Markdown"), TableProblem);
});

test("the workday of a team in New York and San Francisco is right in winter and in summer", () => {
  const winter = new Date("2026-12-17T12:00:00Z");
  const summer = new Date("2026-07-17T12:00:00Z");
  for (const day of [winter, summer]) {
    assert.equal(hoursBetween(day, "Europe/Madrid", "America/New_York"), 6);
    assert.equal(hoursBetween(day, "Europe/Madrid", "America/Los_Angeles"), 9);
  }
  // Two weeks in March: the US has changed its clocks and Europe has not.
  assert.equal(
    hoursBetween(new Date("2026-03-15T12:00:00Z"), "Europe/Madrid", "America/New_York"),
    5,
  );
});

test("an hour is written in twelve, and midnight by its name", () => {
  assert.equal(hourText(9, "midnight"), "9 AM");
  assert.equal(hourText(18, "midnight"), "6 PM");
  assert.equal(hourText(24, "midnight"), "midnight");
  assert.equal(hourText(27, "midnight"), "3 AM");
  assert.ok(isWorkHour(9) && isWorkHour(17) && !isWorkHour(18));
});

test("a meeting rings when it starts, and an answer ends the ring", () => {
  assert.equal(momentAt(0, false), "ring");
  assert.notEqual(momentAt(0, true), "ring");
  assert.match(timeText(0), /^\d{1,2}:\d\d [AP]M$/);
});

test("a drawn circle, triangle and rectangle become clean ones, and writing stays", () => {
  const side = ([x1, y1], [x2, y2]) =>
    Array.from({ length: 12 }, (_, i) => [x1 + ((x2 - x1) * i) / 12, y1 + ((y2 - y1) * i) / 12]);
  const closed = (corners) =>
    corners.flatMap((at, i) => side(at, corners[(i + 1) % corners.length]));
  const rectangle = closed([[0, 0], [200, 0], [200, 120], [0, 120]]); // prettier-ignore
  const triangle = closed([[100, 0], [200, 180], [0, 180]]); // prettier-ignore
  assert.equal(cleanShape(circleAt([100, 100], 160, 160, 36))?.shape, "circle");
  assert.equal(cleanShape([...rectangle, rectangle[0]])?.shape, "rectangle");
  assert.equal(cleanShape([...triangle, triangle[0]])?.shape, "triangle");
  const word = Array.from({ length: 40 }, (_, i) => [i * 6, 60 + Math.sin(i) * 30]);
  assert.equal(cleanShape(word), null);
});
