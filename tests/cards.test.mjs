// Every current project has its own social card (#63): src/assets/cards/<slug>.jpg, named by its
// slug, the picture its page shows and shares.
import assert from "node:assert/strict";
import { existsSync, readdirSync } from "node:fs";
import { readFile } from "node:fs/promises";
import { test } from "node:test";

const projects = JSON.parse(
  await readFile(new URL("../db/projects.json", import.meta.url), "utf8"),
);
const cardsDir = new URL("../src/assets/cards/", import.meta.url);
const hasCard = (slug) => existsSync(new URL(`${slug}.jpg`, cardsDir));
const current = projects.filter((project) => project.status !== "discontinued");

// shortcut: the cards the Mac Task of #63 still draws and renders; each one leaves this list in
// the commit that adds its file, and the list is empty when #63 closes.
const OWED = [
  "batuque",
  "dele-diario",
  "ink-tools",
  "leve",
  "panoram",
  "trickle-tabs",
  "workbench",
];

test("every current project has its card, but those still owed", () => {
  const missing = current.map((project) => project.slug).filter((slug) => !hasCard(slug));
  assert.deepEqual(missing.sort(), [...OWED].sort());
});

test("an owed card is a current project's", () => {
  const slugs = new Set(current.map((project) => project.slug));
  for (const slug of OWED) assert.ok(slugs.has(slug), `${slug} is owed a card but is not current`);
});

test("every card file is named by a project's slug", () => {
  const slugs = new Set(projects.map((project) => project.slug));
  for (const file of readdirSync(cardsDir)) {
    assert.match(file, /\.jpg$/, `${file} is not a .jpg card`);
    assert.ok(slugs.has(file.replace(/\.jpg$/, "")), `${file} names no project's slug`);
  }
});
