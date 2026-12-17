import { readFile } from "node:fs/promises";
import path from "node:path";

import { Resvg } from "@resvg/resvg-js";
import type { APIRoute } from "astro";
import satori from "satori";
import sharp from "sharp";

import { getCopy, getPerson, getSite } from "../../lib/db";
import { woffToSfnt } from "../../lib/fonts";

// The site's one share image: every page links to it but a project's (owner decision, 2026-09-11),
// so a link previews as the home page does: its colors, its heading, and one of the products.

// Colors mirror the tokens in src/styles/tokens.scss. Satori cannot read a stylesheet, so these are
// copies by hand: when a token moves, its copy moves.
const INK = "#0f211a";
const MINT = "#c4f0d3";
const GREEN = "#0b6b43";

const WIDTH = 1200;
const HEIGHT = 630;
// The shared social card grid (skill-deck#261): the copy block sits in a column at x=96.
const COPY_LEFT = 96;
const COPY_WIDTH = 560;
/** The product at the right edge, which it runs off, as a window does on a small screen. */
const PRODUCT = "windowhop";
const PRODUCT_LEFT = 690;
const PRODUCT_WIDTH = 640;

// Fontsource ships static WOFF files; the site itself loads the same families through Astro's font
// provider. They are unpacked before satori sees them: woffToSfnt says why.
const fontFile = async (pkg: string, file: string) =>
  woffToSfnt(await readFile(path.join(process.cwd(), "node_modules", pkg, "files", file)));

/** The product's drawing as a PNG, which satori can read, and its height at the width it takes. */
async function productDrawing() {
  const file = path.join(process.cwd(), "src", "assets", "art", `${PRODUCT}.webp`);
  const { data, info } = await sharp(file).png().toBuffer({ resolveWithObject: true });
  const height = Math.round((PRODUCT_WIDTH * info.height) / info.width);
  return { source: `data:image/png;base64,${data.toString("base64")}`, height };
}

const text = (content: string, style: Record<string, unknown>) => ({
  type: "div",
  props: { style: { display: "flex", ...style }, children: content },
});

export const GET: APIRoute = async () => {
  const site = await getSite();
  const person = await getPerson();
  const { home } = await getCopy();
  const [display, body, bodyStrong, product] = await Promise.all([
    fontFile("@fontsource/funnel-display", "funnel-display-latin-700-normal.woff"),
    fontFile("@fontsource/funnel-sans", "funnel-sans-latin-400-normal.woff"),
    fontFile("@fontsource/funnel-sans", "funnel-sans-latin-600-normal.woff"),
    productDrawing(),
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
          {
            type: "img",
            props: {
              src: product.source,
              style: {
                position: "absolute",
                left: PRODUCT_LEFT,
                top: (HEIGHT - product.height) / 2,
                width: PRODUCT_WIDTH,
                height: product.height,
              },
            },
          },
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
                text(home.heading, {
                  fontFamily: "Funnel Display",
                  fontSize: 104,
                  lineHeight: 0.95,
                  letterSpacing: "-0.04em",
                }),
                text(person.name, { fontSize: 36, fontWeight: 600, marginTop: 36 }),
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

  // resvg writes a lightly compressed RGBA PNG, over the 300 KB share-image limit (skill-deck
  // public-pages.md; WhatsApp has a soft limit near it). The card is opaque, so the alpha channel is
  // dropped and the PNG re-encoded at the highest level with adaptive filtering, without any loss.
  // Do not add `effort`, `quality`, `colours` or `dither`: each switches sharp to a palette PNG.
  const png = await sharp(rendered)
    .removeAlpha()
    .png({ compressionLevel: 9, adaptiveFiltering: true })
    .toBuffer();

  return new Response(new Uint8Array(png), {
    headers: { "Content-Type": "image/png" },
  });
};
