// Invariants the schema cannot express. The content loader keys projects by
// slug, so a duplicate would silently overwrite an entry instead of failing.
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { readFile } from "node:fs/promises";
import { test } from "node:test";

import { projectKinds, retiredKinds } from "../src/lib/kinds.ts";
import { atRoot, hasPage } from "../src/lib/targets.ts";

const read = async (name) =>
  JSON.parse(await readFile(new URL(`../db/${name}.json`, import.meta.url), "utf8"));

const [projects, links, site, copy] = await Promise.all(
  ["projects", "links", "site", "copy"].map(read),
);

const SEARCH_SNIPPET_MAX = 160;

// rule: CNT-5
test("every project has a unique slug", () => {
  const slugs = projects.map((project) => project.slug);
  assert.equal(new Set(slugs).size, slugs.length, `duplicate slugs in ${slugs.join(", ")}`);
});

test("every project has a link, or a note saying why it has none", () => {
  for (const project of projects) {
    const hasLink = Object.values(project.links).some(Boolean);
    assert.ok(hasLink || project.note, `${project.slug} has neither a link nor a note`);
  }
});

// The owner's current projects (#43). A project joins or leaves the current list only when the
// owner changes this list; every other project is Earlier work (#42).
const OWNER_CURRENT = [
  "atlastint",
  "batuque",
  "country-badge",
  "croqui",
  "delediario",
  "ink-tools",
  "leve",
  "lights",
  "macdatepicker",
  "meantime",
  "moon-uniform",
  "panoram",
  "tabelo",
  "teseu",
  "trickle-tabs",
  "windowhop",
  "workbench",
];

// rule: PRJ-5
test("the current projects are exactly the owner's list", () => {
  const current = projects.filter((project) => project.status !== "discontinued");
  assert.deepEqual(current.map((project) => project.slug).sort(), OWNER_CURRENT);
});

test("every current project records its repository and its figures", () => {
  for (const project of projects.filter((project) => project.status !== "discontinued")) {
    assert.ok(project.repo, `${project.slug} has no repo`);
    assert.ok(project.metrics, `${project.slug} has no metrics; run scripts/metrics.mjs`);
  }
});

// A page draws everything from its data (#124): its words, its two colors and its own drawing.
// rule: PRJ-1
test("every current project has a page and its drawing, and no retired one does", () => {
  for (const project of projects) {
    assert.equal(Boolean(project.page), hasPage(project), `${project.slug}: page fields`);
    const drawing = new URL(`../src/assets/art/${project.slug}.webp`, import.meta.url);
    assert.equal(existsSync(drawing), hasPage(project), `${project.slug}: src/assets/art/`);
  }
});

// The home page names its projects by slug, so a retired or renamed one would fail the build late.
// rule: PRJ-3
test("the home page names each project once, and only current ones", () => {
  const named = [...copy.home.cards, ...copy.home.more];
  assert.equal(new Set(named).size, named.length, `repeated in ${named.join(", ")}`);
  for (const slug of [
    ...named,
    ...copy.home.needs.map(({ id }) => id).filter((id) => id !== "api"),
  ]) {
    const project = projects.find((candidate) => candidate.slug === slug);
    assert.ok(project && hasPage(project), `${slug} is no current project`);
  }
});

test("every project kind has a label in the copy", () => {
  for (const project of projects) {
    assert.ok(project.kinds.length > 0, `${project.slug} declares no kind`);
    for (const kind of project.kinds) {
      assert.ok(copy.kinds[kind], `${project.slug} has kind ${kind} without a label`);
    }
  }
});

// A kind is the platform a project runs on, shown as a tag on its card and row: a kind no current
// project has, or a label without a kind, is a leftover (#43).
// rule: PRJ-9
test("every kind is a platform a current project has, with a label", () => {
  const current = projects.filter((project) => project.status !== "discontinued");
  for (const project of projects) {
    for (const kind of project.kinds) {
      assert.ok(projectKinds.includes(kind), `${project.slug} has kind ${kind}, not a platform`);
    }
  }
  for (const kind of projectKinds) {
    assert.ok(
      current.some((project) => project.kinds.includes(kind)),
      `kind ${kind} has no current project, so it is a leftover`,
    );
  }
  assert.deepEqual(Object.keys(copy.kinds).sort(), [...projectKinds].sort());
});

// rule: PRJ-9
test("a retired kind is no current kind and no project uses it (#82)", () => {
  for (const kind of retiredKinds) {
    assert.ok(!projectKinds.includes(kind), `${kind} is retired and still a kind`);
    for (const project of projects) {
      assert.ok(
        !project.kinds.includes(kind),
        `${project.slug} still has the retired kind ${kind}`,
      );
    }
  }
});

test("a project whose kinds come from its repository records the file they come from", () => {
  for (const project of projects.filter((project) => project.kindsFrom)) {
    assert.ok(project.repo, `${project.slug} reads its kinds from no repository`);
  }
  // Ink Tools is a suite: its kinds come from its docs/tools.json (scripts/kinds.mjs).
  assert.equal(
    projects.find((project) => project.slug === "ink-tools")?.kindsFrom,
    "docs/tools.json",
  );
});

test("a suite with no Mac app in its repository's list names none in its copy (#136)", () => {
  for (const project of projects.filter((project) => project.kindsFrom)) {
    if (project.kinds.includes("macos")) continue;
    assert.doesNotMatch(
      JSON.stringify(project),
      /Mac (app|tool)/,
      `${project.slug} names a Mac app`,
    );
  }
});

test("links have unique ids and one of them is email", () => {
  const ids = links.map((link) => link.id);
  assert.equal(new Set(ids).size, ids.length);
  assert.ok(links.some((link) => link.url.startsWith("mailto:")));
});

test("site description fits a search snippet", () => {
  assert.ok(site.description.length <= SEARCH_SNIPPET_MAX, `${site.description.length} characters`);
});

test("the bio only uses the {years} placeholder, counted from a career start in the past", async () => {
  const person = await read("person");
  for (const paragraph of person.bio) {
    for (const [, key] of paragraph.matchAll(/\{(\w+)\}/g)) {
      assert.equal(key, "years", `unknown placeholder {${key}} in the bio`);
    }
  }
  const [year, month] = person.careerStart.split("-").map(Number);
  assert.ok(
    new Date(Date.UTC(year, month - 1)) <= new Date(),
    `careerStart ${person.careerStart} is in the future`,
  );
});

test("a discontinued project says when and why it stopped, and no other project does", () => {
  const fields = ["discontinuedOn", "discontinuedReason", "alternative"];
  for (const project of projects) {
    if (project.status !== "discontinued") {
      for (const field of fields) {
        assert.equal(
          project[field],
          undefined,
          `${project.slug} is ${project.status} with ${field}`,
        );
      }
      continue;
    }
    assert.match(
      project.discontinuedOn ?? "",
      /^\d{4}-(0[1-9]|1[0-2])$/,
      `${project.slug} discontinuedOn`,
    );
    const [year, month] = project.discontinuedOn.split("-").map(Number);
    assert.ok(
      new Date(Date.UTC(year, month - 1)) <= new Date(),
      `${project.slug} stops in the future`,
    );
    assert.ok(project.discontinuedReason?.trim(), `${project.slug} has no discontinuedReason`);
  }
});

// The page of a project with no site of its own is at /<slug>/ (#57, #124), beside the site's own pages and the paths GitHub serves for
// each public repository with a site of its own (martonpaulo.com/<repository> redirects to it), so
// a page's slug may be none of them.
// shortcut: the repositories are those the data names with a public source and a site (every
// Earlier work source counts, as most of them had one); a repository the data does not name is not
// seen. Read the owner's repository list when a session can.
// rule: PRJ-4
test("no project page takes a path the site or a public repository already answers", async () => {
  const { readdir } = await import("node:fs/promises");
  const site = (await readdir(new URL("../src/pages/", import.meta.url))).map((name) =>
    name.replace(/\.[a-z.]+$/, ""),
  );
  const earlier = JSON.parse(
    await readFile(new URL("../db/earlier.json", import.meta.url), "utf8"),
  );
  const repository = (url) => url && new URL(url).pathname.split("/").filter(Boolean)[1];
  const taken = new Set([
    ...site.filter((name) => !name.startsWith("[")),
    "p",
    "work",
    "_astro",
    // GitHub answers for a repository only once it has a site: a project with a live one.
    ...projects
      .filter((project) => project.links.live)
      .map((project) => repository(project.links.source)),
    ...earlier.map((entry) => repository(entry.source)),
  ]);
  for (const project of projects.filter(hasPage).filter(atRoot)) {
    assert.ok(!taken.has(project.slug), `/${project.slug}/ is already answered`);
  }
});

// A privacy policy lives at /<project>/privacy/, beside its project's own page (#113), so the
// project must exist and have that page, or the policy would sit under a path that leads nowhere.
test("every privacy policy belongs to a project with its own page", async () => {
  const policies = await read("privacy");
  const slugs = policies.map((policy) => policy.project);
  assert.equal(new Set(slugs).size, slugs.length, `duplicate policies in ${slugs.join(", ")}`);
  for (const slug of slugs) {
    const project = projects.find((candidate) => candidate.slug === slug);
    assert.ok(project, `db/privacy.json names ${slug}, which is not a project`);
    assert.ok(hasPage(project), `${slug} has a privacy policy but no page of its own`);
  }
});
