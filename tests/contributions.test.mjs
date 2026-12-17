// The contribution calendar of the home page: counted by scripts/metrics.mjs, laid out as GitHub
// draws it (rule: PRJ-7).
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { test } from "node:test";

import { monthsBefore } from "../scripts/lib/contributions.mjs";
import { contributionWeeks, weekdayNames } from "../src/lib/contributions.ts";

const read = async (path) => readFile(new URL(`../${path}`, import.meta.url), "utf8");

test("the months counted end on the day of the count", () => {
  assert.equal(monthsBefore("2026-12-18", 10), "2026-02-19");
  assert.equal(monthsBefore("2026-12-31", 10), "2026-03-01");
  assert.equal(monthsBefore("2026-03-15", 10), "2025-05-16");
});

test("each day falls on its weekday's row and each month over its first day", () => {
  // 2026-02-26 is a Thursday, so four cells come first; March 1 is a Sunday, the second column.
  const counts = Array.from({ length: 40 }, (_, index) => index);
  const calendar = contributionWeeks(
    "2026-02-26",
    counts,
    counts.map(() => 1),
    "en-US",
  );
  assert.equal(calendar.blanks, 4);
  assert.equal(calendar.days[3].date, "2026-03-01");
  assert.equal(calendar.weeks, 7);
  // February has one column before March, too little room for its name.
  assert.deepEqual(calendar.months, [
    { name: "Mar", column: 2 },
    { name: "Apr", column: 6 },
  ]);
});

test("the rows are named Monday, Wednesday and Friday", () => {
  assert.deepEqual(weekdayNames("en-US"), ["", "Mon", "", "Wed", "", "Fri", ""]);
});

test("every organization listed has its picture", async () => {
  const { contributions } = JSON.parse(await read("db/figures.json"));
  for (const login of contributions.organizations) {
    await read(`src/assets/organizations/${login}.png`);
  }
});
