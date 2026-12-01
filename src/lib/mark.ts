import { readFileSync } from "node:fs";
import path from "node:path";

// The mark (#110): the stack's three layers, interface on top, and the spark landing on it. Its
// geometry lives once, in public/favicon.svg, the tile every browser tab shows; the navigation
// pill, the touch icon and favicon.ico are all read from that file, never drawn again.
export const FAVICON_FILE = path.join(process.cwd(), "public", "favicon.svg");

/** The favicon's own source, tile and all. */
export const faviconSvg = (): string => readFileSync(FAVICON_FILE, "utf8");

/** Each shape of the mark, bottom to top, named by its role; the pill colours them by class. */
export const MARK_ROLES = ["data", "service", "interface", "spark"] as const;

const SHAPE = /<(?:rect|path)\b[^>]*\/>/g;
const VIEW_BOX = /viewBox="0 0 ([\d.]+) [\d.]+"/;

/** The side of the mark's square viewBox, in user units. */
export function markSide(svg = faviconSvg()): number {
  const side = VIEW_BOX.exec(svg)?.[1];
  if (!side) throw new Error(`${FAVICON_FILE} has no square viewBox`);
  return Number(side);
}

/**
 * The symbol without its tile, each shape's fill replaced by a class of its role, for the pill.
 * The tile is the first shape of the file; the rest must be one per role.
 */
export function markSymbol(svg = faviconSvg()): string {
  const [tile, ...shapes] = svg.match(SHAPE) ?? [];
  if (!tile || shapes.length !== MARK_ROLES.length) {
    throw new Error(`${FAVICON_FILE} must hold a tile and ${MARK_ROLES.length} shapes`);
  }
  return shapes
    .map((shape, index) => shape.replace(/\sfill="[^"]*"/, ` class="mark__${MARK_ROLES[index]}"`))
    .join("");
}

/** The favicon with square corners: the touch icon is full bleed, and iOS rounds it itself. */
export function squareTile(svg = faviconSvg()): string {
  const [tile] = svg.match(SHAPE) ?? [];
  if (!tile) throw new Error(`${FAVICON_FILE} has no tile`);
  return svg.replace(tile, tile.replace(/\srx="[^"]*"/, ""));
}
