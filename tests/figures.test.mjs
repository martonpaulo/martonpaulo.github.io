// The numbers the site shows (#71, #124): all counted, none written by hand; stars from 10 and
// downloads from 100; the number of projects by tens.
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { test } from "node:test";

import {
  countText,
  DOWNLOADS_SHOWN_FROM,
  downloadsOf,
  roundedCount,
  STARS_SHOWN_FROM,
} from "../src/lib/figures.ts";

const read = async (path) => readFile(new URL(`../${path}`, import.meta.url), "utf8");

// rule: PRJ-8
test("the two thresholds are the owner's", () => {
  assert.equal(STARS_SHOWN_FROM, 10);
  assert.equal(DOWNLOADS_SHOWN_FROM, 100);
});

// rule: PRJ-7
test("a rounded count goes by tens and never says more than there is", () => {
  assert.equal(roundedCount(29), "20+");
  assert.equal(roundedCount(30), "30+");
  assert.equal(roundedCount(31), "30+");
  assert.equal(roundedCount(9), "9");
});

test("a count is grouped as American English writes it", () => {
  assert.equal(countText(1234), "1,234");
});

// rule: PRJ-7
test("the downloads of all projects are the sum of each one's", () => {
  const projects = [{ metrics: { downloads: 12 } }, { metrics: { stars: 3 } }, {}];
  assert.equal(downloadsOf([...projects, { metrics: { downloads: 30 } }]), 42);
  assert.equal(downloadsOf([]), 0);
});

// A number typed into a text goes stale in silence, so the copy names a placeholder instead.
// rule: PRJ-7
test("no text writes by hand a number the site counts", async () => {
  const figures = JSON.parse(await read("db/figures.json"));
  const counted = [
    downloadsOf(JSON.parse(await read("db/projects.json"))),
    figures.closedIssues,
    figures.skills,
    figures.projects,
    figures.contributions.total,
  ].flatMap((count) => [String(count), countText(count), roundedCount(count)]);
  for (const name of ["copy", "person", "projects", "demos"]) {
    const data = JSON.parse(await read(`db/${name}.json`));
    const walk = (value, path) => {
      if (typeof value === "string") {
        for (const count of counted) {
          const typed = new RegExp(`(?<![\\w#-])${count.replace("+", "\\+")}(?![\\w%])`);
          assert.doesNotMatch(value, typed, `db/${name}.json ${path} writes ${count} by hand`);
        }
      } else if (value && typeof value === "object") {
        for (const [key, item] of Object.entries(value)) walk(item, `${path}.${key}`);
      }
    };
    walk(data, "");
  }
});
