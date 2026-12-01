// Body paragraphs start at one edge (#85): a centred paragraph of several lines makes the eye hunt
// for each line's start, so only titles, hero summaries, section headings and Contact are centred.
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { test } from "node:test";

const read = (path) => readFile(new URL(`../${path}`, import.meta.url), "utf8");

/** The pages whose body paragraphs the rule names. */
const BODY_PAGES = ["src/pages/about.astro", "src/pages/[slug].astro"];

// rule: UI-26
test("no body paragraph on About or a project page is centred", async () => {
  for (const path of BODY_PAGES) {
    const source = await read(path);
    const centred = [
      ...source.matchAll(/<(p|section)\b[^>]*class="[^"]*(?:centered-text|stack-center)[^"]*"/g),
    ];
    assert.deepEqual(
      centred.map((match) => match[0]),
      [],
      `${path} centres a body paragraph or its section`,
    );
  }
});
