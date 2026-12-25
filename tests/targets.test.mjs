// Where each project leads (#57, #124): its own page, at the address GitHub leaves free, and what
// every address of before leads to now.
import assert from "node:assert/strict";
import { test } from "node:test";

import { hasPage, oldPageTarget, pagePath, shortAddresses } from "../src/lib/targets.ts";

const live = "https://app.example.com/";
const source = "https://github.com/example/app";
const project = (links, status = "active") => ({ slug: "app", status, links });

// rule: PRJ-4
test("a project with no site of its own takes the short address, the others do not", () => {
  assert.equal(pagePath(project({})), "/app/");
  assert.equal(pagePath(project({ source })), "/app/");
  assert.equal(pagePath(project({ live, source })), "/projects/app/");
});

test("every project has a page until it stops", () => {
  assert.ok(hasPage(project({})));
  assert.ok(!hasPage(project({}, "discontinued")));
});

test("an old address leads to the page, the frozen build, the source or the list", () => {
  const archive = "https://archive.example.com/";
  const to = (item, earlier = []) => oldPageTarget(item, earlier, archive, "/projects/earlier/");
  const gone = project({ source }, "discontinued");
  assert.equal(to(project({ live })), "/projects/app/");
  assert.equal(to(gone, [{ slug: "app-2020", project: "app" }]), `${archive}app-2020/`);
  assert.equal(to(gone, [{ slug: "app-2020", project: "app", planned: true }]), source);
  assert.equal(to(project({}, "discontinued")), "/projects/earlier/");
});

test("an identifier that is no repository name leads to the project's own site", () => {
  const hyphened = { ...project({ live }), slug: "my-app" };
  assert.deepEqual(shortAddresses(hyphened), [
    ["/myapp/", live],
    ["/myapp/privacy/", `${live}privacy/`],
  ]);
  assert.deepEqual(shortAddresses(project({ live })), [], "GitHub answers /app/ itself");
  assert.deepEqual(shortAddresses({ ...hyphened, links: {} }), []);
  assert.deepEqual(shortAddresses({ ...hyphened, status: "discontinued" }), []);
});
