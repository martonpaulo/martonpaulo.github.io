// Text fills its column (#124): the grid gives a paragraph its width, so no style caps one. The check
// itself is scripts/text_width_check.py, which `pnpm validate` runs over src/ and dist/.
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

const check = fileURLToPath(new URL("../scripts/text_width_check.py", import.meta.url));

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
test("the width check allows no cap on text, and leaves a picture alone", async () => {
  assert.equal(await widthCheck("p { max-width: 40rem; }"), 1);
  assert.equal(await widthCheck("p { max-width: var(--width-prose); }"), 1);
  assert.equal(await widthCheck(".copy { max-width: 60ch; }"), 1);
  assert.equal(await widthCheck(":root { --measure: 38rem; }"), 1);
  assert.equal(await widthCheck("img { max-width: 100%; }"), 0);
});
