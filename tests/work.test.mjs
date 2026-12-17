// The dated work history on About (#102): the order and dates the schema cannot express, and the
// built page and Person node that show them.
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { readFile } from "node:fs/promises";
import { test } from "node:test";

const person = JSON.parse(await readFile(new URL("../db/person.json", import.meta.url), "utf8"));
const { work } = person;

// rule: CNT-5
test("the roles run newest first, each ending after it starts", () => {
  for (const [index, role] of work.entries()) {
    if (role.to) assert.ok(role.from <= role.to, `${role.employer} ends before it starts`);
    const older = work[index + 1];
    if (older) assert.ok(older.from < role.from, `${older.employer} is listed after a newer role`);
  }
});

// rule: CNT-5
test("only the newest role may still run, and the oldest starts the career", () => {
  assert.deepEqual(
    work.slice(1).filter((role) => !role.to),
    [],
  );
  assert.equal(work.at(-1).from, person.careerStart);
});

// `pnpm validate` tests before it builds, so this part runs only when a build is present.
const builtAbout = new URL("../dist/about/index.html", import.meta.url);
test(
  "About lists every role with its years, and the Person node names the current employer",
  { skip: !existsSync(builtAbout) && "no build in dist/" },
  async () => {
    const html = await readFile(builtAbout, "utf8");
    for (const role of work) {
      assert.ok(html.includes(role.title), `About lacks the title ${role.title}`);
      assert.ok(html.includes(role.from.slice(0, 4)), `About lacks the year ${role.from}`);
    }
    // The Person node names an employer only while a role runs (#102).
    const current = work.find((role) => !role.to);
    const employer = /"worksFor":\{"@type":"Organization","name":"([^"]*)"\}/.exec(html)?.[1];
    assert.equal(employer, current?.employer);
  },
);
