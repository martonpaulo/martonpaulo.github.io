// Which projects the current lists show, and how a period and a month are written.
import assert from "node:assert/strict";
import { test } from "node:test";

import { fullDate, shortMonth } from "../src/lib/dates.ts";
import { currentOnly, periodLabel } from "../src/lib/status.ts";

// rule: PRJ-13
test("the current lists leave discontinued projects out and keep the order", () => {
  const projects = [
    { slug: "a", status: "active" },
    { slug: "gone-1", status: "discontinued" },
    { slug: "b", status: "archived" },
    { slug: "gone-2", status: "discontinued" },
    { slug: "c", status: "active" },
  ];
  assert.deepEqual(
    currentOnly(projects).map((project) => project.slug),
    ["a", "b", "c"],
  );
});

test("a period reads as one year or a range", () => {
  assert.equal(periodLabel({ from: 2023, to: 2023 }), "2023");
  assert.equal(periodLabel({ from: 2024, to: 2025 }), "2024–2025");
});

test("a month and a day read the same on every build machine", () => {
  assert.equal(shortMonth("2026-10", "en-US"), "Oct 2026");
  assert.equal(shortMonth("2025-01", "en-US"), "Jan 2025");
  assert.equal(fullDate("2026-12-01", "en-US"), "December 1, 2026");
});
