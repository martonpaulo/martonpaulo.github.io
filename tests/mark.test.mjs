// The mark (#110): its geometry lives once, in public/favicon.svg, and every other surface is read
// or rendered from that file. rule: UI-19
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { readFile } from "node:fs/promises";
import { test } from "node:test";

import sharp from "sharp";

import { faviconSvg, MARK_ROLES, markSymbol, squareTile } from "../src/lib/mark.ts";
import { ICO_SIZES, faviconPng, unpackIco } from "../scripts/lib/favicon.mjs";

const TOUCH_SIZE = 180;
// The bracket mark this one replaced, in any of its drawn forms.
const BRACKET_PATHS = /M9 3H4v17h5|M10\.5 4\.5h-5v17h5|M10 6\.5H6\.5v11H10/;

test("favicon.ico holds the SVG rendered at 16, 32 and 48 px, never edited by hand", async () => {
  const frames = unpackIco(await readFile(new URL("../public/favicon.ico", import.meta.url)));
  assert.deepEqual(
    frames.map((frame) => frame.size),
    ICO_SIZES,
  );
  for (const frame of frames) {
    assert.ok(
      frame.bytes.equals(await faviconPng(frame.size)),
      `the ${frame.size} px frame differs from public/favicon.svg: run node scripts/favicon.mjs`,
    );
  }
});

test("the pill's mark is the favicon's shapes without the tile, one class per role", () => {
  const symbol = markSymbol();
  assert.doesNotMatch(symbol, /fill=/);
  for (const role of MARK_ROLES) assert.match(symbol, new RegExp(`class="mark__${role}"`));
  for (const shape of symbol.matchAll(/<(?:rect|path)\b[^>]*\/>/g)) {
    const geometry = shape[0].replace(/\sclass="[^"]*"/, "");
    assert.ok(faviconSvg().includes(geometry.slice(0, -2)), `${geometry} is not the favicon's`);
  }
});

test("the touch icon's source is the tile with square corners", () => {
  assert.doesNotMatch(squareTile().match(/<rect[^>]*>/)[0], /rx=/);
  assert.match(faviconSvg().match(/<rect[^>]*>/)[0], /rx=/);
});

// `pnpm validate` tests before it builds, so this part runs only when a build is present.
const builtTouchIcon = new URL("../dist/apple-touch-icon.png", import.meta.url);
test(
  "the built touch icon is opaque, at 180 px",
  { skip: !existsSync(builtTouchIcon) && "no build in dist/" },
  async () => {
    const meta = await sharp(await readFile(builtTouchIcon)).metadata();
    assert.deepEqual([meta.width, meta.height, meta.hasAlpha], [TOUCH_SIZE, TOUCH_SIZE, false]);
  },
);

test("nothing draws the bracket mark any more", async () => {
  const sources = ["src/components/Mark.astro", "src/pages/apple-touch-icon.png.ts"];
  for (const file of [...sources, "public/favicon.svg"]) {
    const text = await readFile(new URL(`../${file}`, import.meta.url), "utf8");
    assert.doesNotMatch(text, BRACKET_PATHS, file);
  }
});
