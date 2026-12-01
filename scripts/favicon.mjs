// Renders public/favicon.ico from public/favicon.svg (#110): one PNG frame per size, packed in the
// ICO container, so the file Google and old browsers read is never edited by hand.
// tests/mark.test.mjs renders the frames again and fails when the file has drifted from the SVG.
//
//   node scripts/favicon.mjs
import { writeFile } from "node:fs/promises";

import { icoFile } from "./lib/favicon.mjs";

await writeFile(new URL("../public/favicon.ico", import.meta.url), await icoFile());
