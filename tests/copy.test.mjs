// The copy rules of #62: no string a visitor reads in db/ holds an exclamation mark or a word from
// the banned list below, the one place that list is kept (plain words, no hype or AI cliché).
import assert from "node:assert/strict";
import { readdir, readFile } from "node:fs/promises";
import { test } from "node:test";

import { aboutDescription } from "../src/lib/copy.ts";

const BANNED_WORDS = [
  "unlock",
  "vibrant",
  "journey",
  "seamless",
  "seamlessly",
  "passionate",
  "cutting-edge",
  "delve",
  "dive",
  "magic",
  "unique",
  "revolutionary",
  "game-changer",
  "empower",
  "elevate",
];

// Fields that hold addresses, paths or styles, never words a visitor reads.
const NOT_COPY = new Set([
  "url",
  "live",
  "source",
  "package",
  "src",
  "gradient",
  "alternative",
  "repo",
]);

/** Every visible string of a JSON value, with its path. */
function* strings(value, path = "") {
  if (typeof value === "string") yield [path, value];
  else if (Array.isArray(value)) {
    for (const [index, item] of value.entries()) yield* strings(item, `${path}[${index}]`);
  } else if (value && typeof value === "object") {
    for (const [key, item] of Object.entries(value)) {
      if (!NOT_COPY.has(key)) yield* strings(item, path ? `${path}.${key}` : key);
    }
  }
}

const bannedPattern = new RegExp(`\\b(${BANNED_WORDS.join("|")})\\b`, "i");

/** The first rule a string breaks, or null. */
function breach(text) {
  if (text.includes("!")) return "an exclamation mark";
  const word = text.match(bannedPattern)?.[1];
  return word ? `the banned word «${word}»` : null;
}

test("the check flags an exclamation mark and a banned word", () => {
  assert.equal(breach("Try it now!"), "an exclamation mark");
  assert.equal(breach("A Seamless editor."), "the banned word «Seamless»");
  assert.equal(breach("A table editor that runs offline."), null);
});

test("no visible string in db/ breaks the copy rules", async () => {
  const dir = new URL("../db/", import.meta.url);
  for (const name of (await readdir(dir)).filter((file) => file.endsWith(".json"))) {
    const data = JSON.parse(await readFile(new URL(name, dir), "utf8"));
    for (const [path, text] of strings(data)) {
      assert.equal(breach(text), null, `db/${name} ${path}: ${text}`);
    }
  }
});

test("the About description keeps the role's capitals", async () => {
  const read = async (name) =>
    JSON.parse(await readFile(new URL(`../db/${name}`, import.meta.url), "utf8"));
  const [person, copy] = await Promise.all([read("person.json"), read("copy.json")]);
  assert.ok(aboutDescription(copy.about.description, person).includes(person.role));
  const role = { name: "Name", role: "AI Developer", location: "Place" };
  assert.equal(
    aboutDescription("{name}, {role} in {location}.", role),
    "Name, AI Developer in Place.",
  );
});
