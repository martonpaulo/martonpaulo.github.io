// The favicon.ico frames and their container, shared by scripts/favicon.mjs and its test.
import sharp from "sharp";

import { faviconSvg, markSide } from "../../src/lib/mark.ts";

/** The pixel sizes favicon.ico holds (public-pages standard: 16, 32 and 48). */
export const ICO_SIZES = [16, 32, 48];

// sharp sizes an SVG by its viewBox at 72 dots per inch.
const SVG_DPI = 72;
// ICO layout: a 6-byte header, then one 16-byte directory entry per image, then the images.
const HEADER_BYTES = 6;
const ENTRY_BYTES = 16;
const ICON_TYPE = 1;
const COLOR_PLANES = 1;
const BITS_PER_PIXEL = 32;
// Byte offsets of the header's fields, then of a directory entry's.
const TYPE_AT = 2;
const COUNT_AT = 4;
const HEIGHT_AT = 1;
const PLANES_AT = 4;
const BITS_AT = 6;
const LENGTH_AT = 8;
const OFFSET_AT = 12;

/** public/favicon.svg rasterised at `size` pixels square, as PNG bytes. */
export async function faviconPng(size) {
  const svg = faviconSvg();
  return sharp(Buffer.from(svg), { density: (SVG_DPI * size) / markSide(svg) })
    .png()
    .toBuffer();
}

/** An ICO file holding `pngs`, each `{ size, bytes }`, stored as PNG frames. */
export function packIco(pngs) {
  const header = Buffer.alloc(HEADER_BYTES);
  header.writeUInt16LE(ICON_TYPE, TYPE_AT);
  header.writeUInt16LE(pngs.length, COUNT_AT);
  let offset = HEADER_BYTES + ENTRY_BYTES * pngs.length;
  const entries = pngs.map(({ size, bytes }) => {
    const entry = Buffer.alloc(ENTRY_BYTES);
    entry.writeUInt8(size, 0);
    entry.writeUInt8(size, HEIGHT_AT);
    entry.writeUInt16LE(COLOR_PLANES, PLANES_AT);
    entry.writeUInt16LE(BITS_PER_PIXEL, BITS_AT);
    entry.writeUInt32LE(bytes.length, LENGTH_AT);
    entry.writeUInt32LE(offset, OFFSET_AT);
    offset += bytes.length;
    return entry;
  });
  return Buffer.concat([header, ...entries, ...pngs.map(({ bytes }) => bytes)]);
}

/** Each frame of an ICO file, `{ size, bytes }`, as its directory lists it. */
export function unpackIco(ico) {
  const count = ico.readUInt16LE(COUNT_AT);
  return Array.from({ length: count }, (_, index) => {
    const at = HEADER_BYTES + ENTRY_BYTES * index;
    const length = ico.readUInt32LE(at + LENGTH_AT);
    const offset = ico.readUInt32LE(at + OFFSET_AT);
    return { size: ico.readUInt8(at), bytes: ico.subarray(offset, offset + length) };
  });
}

/** favicon.ico as it must be, rendered from public/favicon.svg. */
export async function icoFile() {
  return packIco(
    await Promise.all(ICO_SIZES.map(async (size) => ({ size, bytes: await faviconPng(size) }))),
  );
}
