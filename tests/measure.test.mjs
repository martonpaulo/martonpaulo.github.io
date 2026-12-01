// Running text takes one reading measure while layout blocks fill their column (#89): one token
// owns the 38 rem, the pages the rule names use it, and the width check refuses every other cap on text.
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

const read = (path) => readFile(new URL(`../${path}`, import.meta.url), "utf8");
const check = fileURLToPath(new URL("../scripts/text_width_check.py", import.meta.url));

/** The running text the rule names, each with the source that puts it on the measure. */
const MEASURED = [
  ["src/pages/about.astro", /<div class="measure">/],
  ["src/pages/index.astro", /<ul class="dot-list measure"/],
  ["src/pages/[slug].astro", /<p class="measure">\{project\.description\}<\/p>/],
  ["src/components/Footer.scss", /\.footer \.lede \{\s*max-width: var\(--width-prose\);/],
];

/** Runs the width check over one stylesheet and returns its exit code. */
async function widthCheck(css) {
  const folder = await mkdtemp(join(tmpdir(), "measure-"));
  try {
    await writeFile(join(folder, "page.scss"), `html { scrollbar-gutter: stable; }\n${css}\n`);
    return spawnSync("python3", [check, folder], { encoding: "utf8" }).status;
  } finally {
    await rm(folder, { recursive: true, force: true });
  }
}

// rule: UI-25
test("one token holds the 38 rem reading measure", async () => {
  const tokens = await read("src/styles/tokens.scss");
  assert.deepEqual(
    [...tokens.matchAll(/--width-prose:\s*([^;]+);/g)].map((match) => match[1]),
    ["38rem"],
  );
});

// rule: UI-25
test("About, the project body, Lately and Contact take the measure", async () => {
  for (const [path, pattern] of MEASURED) {
    assert.match(await read(path), pattern, `${path} leaves its running text off the measure`);
  }
});

// rule: UI-25
test("the width check allows only the measure token on text", async () => {
  assert.equal(await widthCheck(".measure { max-width: var(--width-prose); }"), 0);
  assert.equal(await widthCheck("p { max-width: var(--width-prose); }"), 0);
  assert.equal(await widthCheck("p { max-width: 40rem; }"), 1);
  assert.equal(await widthCheck(".copy { max-width: 60ch; }"), 1);
  assert.equal(await widthCheck(":root { --measure: 38rem; }"), 1);
});
