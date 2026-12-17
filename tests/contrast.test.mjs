// Each project brings its own two colors (#124): a deep ground and a pale one. Everything the pages
// write on them stays readable, WCAG 2.2 AA, whatever pair a new project brings.
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { test } from "node:test";

import { hex, ratio } from "../scripts/lib/contrast.mjs";

const AA_TEXT = 4.5;
const WHITE = [255, 255, 255];
const INK = hex("#0f211a");
/** The muted text of a light ground, and white at the share `on-deep` gives it (_states.scss). */
const MUTED = hex("#43574d");
const MUTED_ON_DEEP = 0.88;

const read = (path) => readFile(new URL(`../${path}`, import.meta.url), "utf8");
const projects = JSON.parse(await read("db/projects.json")).filter(({ page }) => page);

const over = (ground, share) => WHITE.map((value, c) => value * share + ground[c] * (1 - share));

test("the inks here are the ones the styles use", async () => {
  const [tokens, states] = await Promise.all(
    ["src/styles/tokens.scss", "src/styles/_states.scss"].map(read),
  );
  assert.match(tokens, /--ink: #0f211a;/);
  assert.match(tokens, /--text-muted: #43574d;/);
  assert.match(states, /--text-muted: rgb\(255 255 255 \/ 88%\);/);
});

// rule: UI-4, rule: UI-27
test("every project's text holds AA on its own two grounds", () => {
  for (const { slug, page } of projects) {
    const [deep, pale] = [hex(page.colors.deep), hex(page.colors.pale)];
    const pairs = {
      "its name on its pale ground": [deep, pale],
      "a small heading on white": [deep, WHITE],
      "the text on its pale ground": [INK, pale],
      "muted text on its pale ground": [MUTED, pale],
      "the text on its deep ground": [WHITE, deep],
      "muted text on its deep ground": [over(deep, MUTED_ON_DEEP), deep],
    };
    for (const [what, [text, ground]] of Object.entries(pairs)) {
      const measured = ratio(text, ground);
      assert.ok(measured >= AA_TEXT, `${slug}: ${what} is ${measured.toFixed(2)}:1`);
    }
  }
});
