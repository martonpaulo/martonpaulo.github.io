// Body paragraphs start at one edge (#85): a centred paragraph of several lines makes the eye hunt
// for each line's start. Since #124 the whole site has one left edge, so no text is centred but a
// button's label and a small version's own drawing.
import assert from "node:assert/strict";
import { readdir, readFile } from "node:fs/promises";
import { test } from "node:test";

const src = new URL("../src/", import.meta.url);
/** A button's label, and the screens src/demos/ draws, which follow their own product. */
const CENTRED = /^(components\/Button\.scss|demos\/)/;

// rule: UI-26
test("no text of a page is centred", async () => {
  const styles = (await readdir(src, { recursive: true })).filter((path) => path.endsWith(".scss"));
  assert.ok(styles.length > 0, "no stylesheet in src/");
  for (const path of styles.filter((name) => !CENTRED.test(name))) {
    const scss = await readFile(new URL(path, src), "utf8");
    assert.doesNotMatch(scss, /text-align:\s*center/, `src/${path} centres its text`);
  }
});
