// The copy rules of #62: no string a visitor reads in db/ holds an exclamation mark, a word from the
// banned list or a phrase from the banned patterns below, the one place both lists are kept (plain
// words, no hype, none of the phrasing machine-written text leans on). Rule-of-three adjective lists
// and slogans are judged by a reader; a regular expression cannot tell them from an ordinary list.
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { readdir, readFile } from "node:fs/promises";
import { test } from "node:test";

import { aboutDescription, hyphenatedParts, sentenceCase } from "../src/lib/copy.ts";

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
  "empowers",
  "empowering",
  "elevate",
  "elevates",
  "elevating",
  "unlocks",
  "unlocking",
  "leverage",
  "leverages",
  "leveraging",
  "robust",
  "powerful",
  "harness",
  "harnesses",
  "harnessing",
  "crafted",
  "ship",
  "ships",
  "shipped",
  "shipping",
];

// Phrases and shapes, each with the name a failure prints.
const BANNED_PATTERNS = [
  [/\bat the intersection of\b/i, "«at the intersection of»"],
  [/\bnot (just|only|merely)\b/i, "a «not just X but Y» contrast"],
  [/\bfrom (an? )?(idea|concept) to\b/i, "a «from X to Y» slogan"],
  [/(^|[.?:;]\s+)Whether\b/, "a sentence that starts with «Whether»"],
  [/\u2014/, "an em dash"],
  [/\s\u2013\s|\p{L}\u2013\p{L}/u, "an en dash used as a dash"],
  [
    /\b(since|for a living)\b.*\b(19|20)\d\d\b|\bsince (19|20)\d\d\b/i,
    "a fixed start year; say {years}",
  ],
  [/\bfor a living\b/i, "«for a living»"],
];

// Fields that transcribe text drawn in an image, which the alt text must repeat as it is.
const TRANSCRIBED = new Set(["cardAlt", "alt"]);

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

/** The first rule a string breaks, or null. A tagline never opens with a label and a colon. */
function breach(text, path = "") {
  if (text.includes("!")) return "an exclamation mark";
  const word = text.match(bannedPattern)?.[1];
  if (word) return `the banned word «${word}»`;
  const field = path.split(".").at(-1);
  if (TRANSCRIBED.has(field)) return null;
  if (field === "tagline" && text.includes(":")) return "a colon in a tagline";
  return BANNED_PATTERNS.find(([pattern]) => pattern.test(text))?.[1] ?? null;
}

test("the check flags an exclamation mark and a banned word", () => {
  assert.equal(breach("Try it now!"), "an exclamation mark");
  assert.equal(breach("A Seamless editor."), "the banned word «Seamless»");
  assert.equal(breach("A table editor that runs offline."), null);
});

test("the check flags each banned phrase and a colon in a tagline", () => {
  assert.equal(breach("Tools that leverage agents."), "the banned word «leverage»");
  assert.equal(breach("Windows, not just apps."), "a «not just X but Y» contrast");
  assert.equal(breach("Code that is safe to ship."), "the banned word «ship»");
  assert.equal(breach("From idea to finished product."), "a «from X to Y» slogan");
  assert.equal(breach("Fast. Whether you code or not."), "a sentence that starts with «Whether»");
  assert.equal(breach("A tool \u2014 for you."), "an em dash");
  assert.equal(breach("A tool \u2013 for you."), "an en dash used as a dash");
  assert.equal(breach("Active 2024\u20132025."), null);
  assert.equal(breach("I ship apps."), "the banned word «ship»");
  assert.equal(breach("Writing code since 2019."), "a fixed start year; say {years}");
  assert.equal(breach("Coffee: order and pay.", "[0].tagline"), "a colon in a tagline");
  assert.equal(breach("Windows, not just apps.", "[0].cardAlt"), null);
  assert.equal(breach("Free until 2:00 PM.", "[0].description"), null);
});

test("no visible string in db/ breaks the copy rules", async () => {
  const dir = new URL("../db/", import.meta.url);
  for (const name of (await readdir(dir)).filter((file) => file.endsWith(".json"))) {
    const data = JSON.parse(await readFile(new URL(name, dir), "utf8"));
    for (const [path, text] of strings(data)) {
      assert.equal(breach(text, path), null, `db/${name} ${path}: ${text}`);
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

// `pnpm validate` tests before it builds, so this part runs only when a build is present.
const built = new URL("../dist/", import.meta.url);
test(
  "no built page shows an unfilled {years}",
  { skip: !existsSync(new URL("index.html", built)) && "no build in dist/" },
  async () => {
    for (const page of ["index.html", "about/index.html"]) {
      assert.doesNotMatch(await readFile(new URL(page, built), "utf8"), /\{years\}/, page);
    }
  },
);

// The Contact section is on every page, most of which list no project, and says email once (#86).
test("the Contact text names email once and points at no list it may not have", async () => {
  const copy = JSON.parse(await readFile(new URL("../db/copy.json", import.meta.url), "utf8"));
  const lede = copy.contact.lede;
  assert.equal(lede.match(/\bemail\b/gi)?.length, 1, lede);
  assert.doesNotMatch(lede, /these projects/i);
});

// A browser breaks a line after a hyphen; a tagline keeps its hyphenated words whole (#87).
test("hyphenatedParts keeps each hyphenated word whole and the rest as it is", () => {
  const text = "Unofficial plugins for Supernote e-ink tablets, with a command-line tool.";
  const parts = hyphenatedParts(text);
  assert.equal(parts.map((part) => part.text).join(""), text);
  assert.deepEqual(
    parts.filter((part) => part.whole).map((part) => part.text),
    ["e-ink", "command-line"],
  );
  assert.deepEqual(hyphenatedParts("no hyphen"), [{ text: "no hyphen", whole: false }]);
});

test("sentenceCase lowers a title-case role and keeps acronyms (#100)", () => {
  assert.equal(
    sentenceCase("Senior Full Stack Engineer and AI Developer"),
    "senior full stack engineer and AI developer",
  );
});
