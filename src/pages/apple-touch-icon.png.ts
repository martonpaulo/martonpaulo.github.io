import type { APIRoute } from "astro";
import sharp from "sharp";

import { markSide, squareTile } from "../lib/mark";

// iOS ignores SVG icons, so the touch icon is public/favicon.svg rasterised at build, full-bleed
// and opaque (iOS rounds the corners itself and draws transparency as black).
const SIZE = 180;
// sharp sizes an SVG by its viewBox at 72 dots per inch.
const SVG_DPI = 72;

export const GET: APIRoute = async () => {
  const png = await sharp(Buffer.from(squareTile()), { density: (SVG_DPI * SIZE) / markSide() })
    .removeAlpha()
    .png()
    .toBuffer();
  return new Response(new Uint8Array(png), { headers: { "Content-Type": "image/png" } });
};
