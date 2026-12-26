// The weekly count (#126): it publishes only when a number changed and `pnpm validate` passed, and
// any other end leaves the counted files as the last commit has them (rule: PRJ-7).
import assert from "node:assert/strict";
import { test } from "node:test";

import { numbersChanged, refresh, withoutDays } from "../scripts/lib/figures-refresh.mjs";

const FIGURES = { at: "2026-12-17", projects: 29, contributions: { total: 23328, counts: [0, 3] } };
const PROJECTS = [{ slug: "example", metrics: { stars: 4, downloads: 120, at: "2026-12-17" } }];
const text = (value) => `${JSON.stringify(value, null, 2)}\n`;

/** Steps that record what ran; `after` is what the count leaves on disk. */
function steps({ ready = "", after = {}, fail = [] } = {}) {
  const ran = [];
  const files = { "db/figures.json": FIGURES, "db/projects.json": PROJECTS };
  const disk = { ...files, ...after };
  const status = (name) => () => {
    ran.push(name);
    return fail.includes(name) ? 1 : 0;
  };
  return {
    ran,
    lines: [],
    ready: () => ready,
    committed: (path) => text(files[path]),
    current: (path) => text(disk[path]),
    count: status("count"),
    format: status("format"),
    validate: status("validate"),
    commit: status("commit"),
    push: status("push"),
    restore: () => ran.push("restore"),
    say(line) {
      this.lines.push(line);
    },
    warn(line) {
      this.lines.push(line);
    },
  };
}

const later = (value) => JSON.parse(JSON.stringify(value).replaceAll("2026-12-17", "2026-12-28"));

test("the day of a count is not a number", () => {
  assert.deepEqual(withoutDays(PROJECTS), [
    { slug: "example", metrics: { stars: 4, downloads: 120 } },
  ]);
  assert.equal(numbersChanged(text(FIGURES), text(later(FIGURES))), false);
  assert.equal(numbersChanged(text(FIGURES), text({ ...FIGURES, projects: 30 })), true);
});

test("a count whose numbers are all the same is restored and not published", async () => {
  const pass = steps({
    after: { "db/figures.json": later(FIGURES), "db/projects.json": later(PROJECTS) },
  });
  assert.equal(await refresh(pass), 0);
  assert.deepEqual(pass.ran, ["count", "format", "restore"]);
});

test("a changed number is validated, committed and pushed", async () => {
  const stars = [{ ...PROJECTS[0], metrics: { ...PROJECTS[0].metrics, stars: 5 } }];
  const pass = steps({ after: { "db/projects.json": stars } });
  assert.equal(await refresh(pass), 0);
  assert.deepEqual(pass.ran, ["count", "format", "validate", "commit", "push"]);
});

test("a failed validation restores the counted files and fails", async () => {
  const pass = steps({
    after: { "db/figures.json": { ...FIGURES, skills: 51 } },
    fail: ["validate"],
  });
  assert.equal(await refresh(pass), 1);
  assert.deepEqual(pass.ran, ["count", "format", "validate", "restore"]);
  assert.match(pass.lines.at(-1), /pnpm validate failed; the counted files were restored/);
});

test("a failed count changes nothing and says so", async () => {
  const pass = steps({ fail: ["count"] });
  assert.equal(await refresh(pass), 1);
  assert.deepEqual(pass.ran, ["count", "restore"]);
  assert.match(pass.lines.at(-1), /the count stopped/);
});

test("a checkout that is not ready is not counted and not restored", async () => {
  const pass = steps({ ready: "it has changes of its own" });
  assert.equal(await refresh(pass), 1);
  assert.deepEqual(pass.ran, []);
  assert.match(pass.lines.at(-1), /it has changes of its own; nothing was restored/);
});

test("a commit that was not pushed is kept for a push by hand", async () => {
  const pass = steps({
    after: { "db/figures.json": { ...FIGURES, projects: 30 } },
    fail: ["push"],
  });
  assert.equal(await refresh(pass), 1);
  assert.deepEqual(pass.ran, ["count", "format", "validate", "commit", "push"]);
});
