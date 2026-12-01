import assert from "node:assert/strict";
import { test } from "node:test";

import { coverEnlargement } from "../src/lib/cover.ts";

// A screenshot wider than its 16:10 box is drawn wider than the box, and its `sizes` says so (#93).
test("cover art wider than its box is drawn proportionally wider", () => {
  assert.equal(coverEnlargement(463, 398), 1);
  assert.ok(Math.abs(coverEnlargement(1367, 700) - 1.2205) < 0.001);
});
