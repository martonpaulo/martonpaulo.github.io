import { readFile } from "node:fs/promises";
import path from "node:path";

import { Resvg } from "@resvg/resvg-js";
import type { APIRoute } from "astro";
import satori from "satori";
import sharp from "sharp";

import { getCopy, getPerson, getSite } from "../lib/db";
import { woffToSfnt } from "../lib/fonts";

// The site's one share image: every page links to it but a project's (owner decision, 2026-09-11),
// so a link previews as the home page does: its colors, his name, and real screens of what he built,
// never a drawing (owner decision, #137).

// Colors mirror the tokens in src/styles/tokens.scss. Satori cannot read a stylesheet, so these are
// copies by hand: when a token moves, its copy moves.
const INK = "#0f211a";
const MINT = "#c4f0d3";
const GREEN = "#0b6b43";

const WIDTH = 1200;
const HEIGHT = 630;
// The shared social card grid (skill-deck#261): the copy block sits in a column at x=96.
const COPY_LEFT = 96;
const COPY_WIDTH = 470;
/** The screens stand in a square of two rows, the same margin from the three edges of the card. */
const GRID_MARGIN = 24;
const GRID_GAP = 16;
const TILE = (HEIGHT - 2 * GRID_MARGIN - GRID_GAP) / 2;
const TILE_RADIUS = 20;

/**
 * The products on the card, in reading order: src/assets/screens/<slug>.webp is a capture of the
 * running app, and `crop` the square of it, in its own pixels, that still reads at thumbnail size.
 */
const SCREENS = [
  { slug: "panoram", crop: undefined },
  { slug: "batuque", crop: { left: 427, top: 128, width: 346, height: 346 } },
  { slug: "meantime", crop: { left: 46, top: 38, width: 840, height: 840 } },
  { slug: "country-badge", crop: { left: 549, top: 108, width: 488, height: 488 } },
] as const;

// Fontsource ships static WOFF files; the site itself loads the same families through Astro's font
// provider. They are unpacked before satori sees them: woffToSfnt says why.
const fontFile = async (pkg: string, file: string) =>
  woffToSfnt(await readFile(path.join(process.cwd(), "node_modules", pkg, "files", file)));

/** One screen as a PNG, which satori can read; with no crop, the square at its top left corner. */
async function screenTile({ slug, crop }: (typeof SCREENS)[number], index: number) {
  const file = path.join(process.cwd(), "src", "assets", "screens", `${slug}.webp`);
  const screen = sharp(file);
  const png = await (crop ? screen.extract(crop) : screen)
    .resize(TILE, TILE, { fit: "cover", position: "left top" })
    .png()
    .toBuffer();
  const step = TILE + GRID_GAP;
  return {
    type: "img",
    props: {
      src: `data:image/png;base64,${png.toString("base64")}`,
      style: {
        position: "absolute",
        left: WIDTH - GRID_MARGIN - TILE - (index % 2 === 0 ? step : 0),
        top: GRID_MARGIN + Math.floor(index / 2) * step,
        width: TILE,
        height: TILE,
        borderRadius: TILE_RADIUS,
      },
    },
  };
}

const text = (content: string, style: Record<string, unknown>) => ({
  type: "div",
  props: { style: { display: "flex", ...style }, children: content },
});

export const GET: APIRoute = async () => {
  const site = await getSite();
  const person = await getPerson();
  const { home } = await getCopy();
  const [display, body, bodyStrong, screens] = await Promise.all([
    fontFile("@fontsource/funnel-display", "funnel-display-latin-700-normal.woff"),
    fontFile("@fontsource/funnel-sans", "funnel-sans-latin-400-normal.woff"),
    fontFile("@fontsource/funnel-sans", "funnel-sans-latin-600-normal.woff"),
    Promise.all(SCREENS.map(screenTile)),
  ]);

  const svg = await satori(
    {
      type: "div",
      props: {
        style: {
          position: "relative",
          display: "flex",
          width: WIDTH,
          height: HEIGHT,
          background: MINT,
          color: INK,
          fontFamily: "Funnel Sans",
        },
        children: [
          ...screens,
          {
            type: "div",
            props: {
              style: {
                position: "absolute",
                left: COPY_LEFT,
                top: 0,
                width: COPY_WIDTH,
                height: HEIGHT,
                display: "flex",
                flexDirection: "column",
                justifyContent: "center",
              },
              children: [
                text(person.name, {
                  fontFamily: "Funnel Display",
                  fontSize: 120,
                  lineHeight: 0.95,
                  letterSpacing: "-0.04em",
                }),
                text(home.heading, { fontSize: 36, fontWeight: 600, marginTop: 36 }),
                text(person.role, { fontSize: 32, lineHeight: 1.25, marginTop: 4 }),
                text(new URL(site.url).host, {
                  fontSize: 28,
                  fontWeight: 600,
                  color: GREEN,
                  marginTop: 28,
                }),
              ],
            },
          },
        ],
      },
    },
    {
      width: WIDTH,
      height: HEIGHT,
      fonts: [
        { name: "Funnel Display", data: display, weight: 400, style: "normal" },
        { name: "Funnel Sans", data: body, weight: 400, style: "normal" },
        { name: "Funnel Sans", data: bodyStrong, weight: 600, style: "normal" },
      ],
    },
  );

  // satori emits glyph outlines, so resvg needs no fonts; scanning the system
  // font database is what made each render take seconds instead of milliseconds.
  const rendered = new Resvg(svg, {
    fitTo: { mode: "width", value: WIDTH },
    font: { loadSystemFonts: false },
  })
    .render()
    .asPng();

  // The address standard names a JPEG (#119). The quality keeps the letters' edges clean, with no
  // chroma subsampling, at a size far below the 300 KB share-image limit.
  const jpeg = await sharp(rendered)
    .jpeg({ quality: 90, chromaSubsampling: "4:4:4", mozjpeg: true })
    .toBuffer();

  return new Response(new Uint8Array(jpeg), {
    headers: { "Content-Type": "image/jpeg" },
  });
};
