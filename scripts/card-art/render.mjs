// Draws src/assets/art/<slug>.webp, the picture each project has across the site (#124), from the
// drawing the product's own social card already carries: the card is rendered with its words hidden
// and its ground removed, so what is written is the drawing alone, trimmed, on transparency.
//
// The card sources live in the product repositories, checked out in the workspace this repository is
// in. Run it after a product's card changes; nothing in the build depends on it.
//
//   pnpm card-art [<slug>...]
/* global document, getComputedStyle */
import path from "node:path";

import sharp from "sharp";

import { launchChrome } from "../lib/browser.mjs";

const WORKSPACE = path.resolve(process.cwd(), "..", "..");
const OUT = path.join(process.cwd(), "src", "assets", "art");
const CARD = "design/social-card/social-card.html";
const CARD_SIZE = { width: 1200, height: 630 };
/** Room around the card, and the window it is drawn in: a drawing that runs off its edge comes out whole. */
const MARGIN = 200;
const VIEWPORT = { width: 2000, height: 1300 };
/** The widest a drawing is ever shown, at two pixels a point (artWidths in src/lib/images.ts). */
const MAX_WIDTH = 1300;
const QUALITY = 88;
/** Web fonts and the drawings made by a script settle after the page has loaded. */
const SETTLE_MS = 600;

// slug -> the folder of the repository that draws its card. The other projects have no card with a
// drawing of its own: their picture was made once, from the product's screen or icon.
const REPOS = {
  atlastint: "atlastint",
  "country-badge": "country-badge",
  delediario: "dele-diario",
  "ink-tools": "ink-tools",
  leve: "leve",
  meantime: "meantime",
  "moon-uniform": "moon-uniform",
  panoram: "panoram",
  tabelo: "tabelo",
  teseu: "teseu",
  "trickle-tabs": "trickle-tabs",
  windowhop: "windowhop",
  workbench: "workbench/workbench",
};

// The ground is painted by the card itself and by its ::before, so hiding the words is not enough.
const DRAWING_ALONE = `
  html, body { background: transparent !important; overflow: visible !important; }
  [data-card] {
    width: ${CARD_SIZE.width}px !important; height: ${CARD_SIZE.height}px !important;
    margin: ${MARGIN}px !important; overflow: visible !important; background: none !important;
  }
  [data-card]::before, [data-card]::after { display: none !important; }
  .copy, .copy * { visibility: hidden !important; }
`;

/** A part at least this wide, as a share of the card, is the drawing's own frame and not a detail. */
const FRAME = 0.2;

const asked = process.argv.slice(2);
const unknown = asked.filter((slug) => !(slug in REPOS));
if (unknown.length > 0) throw new Error(`no card is known for ${unknown.join(", ")}`);

const browser = await launchChrome();
try {
  for (const slug of asked.length > 0 ? asked : Object.keys(REPOS)) {
    const page = await browser.newPage({ viewport: VIEWPORT, deviceScaleFactor: 2 });
    await page.goto(`file://${path.join(WORKSPACE, REPOS[slug], CARD)}`);
    // Most pages draw the card in a box; two of them are the card themselves.
    await page.evaluate(() =>
      (document.querySelector("body > .card") ?? document.body).setAttribute("data-card", ""),
    );
    await page.addStyleTag({ content: DRAWING_ALONE });
    // The pages give a drawing its shadow (--shadow-art), so the card's own one goes.
    await page.locator("[data-card] *").evaluateAll((parts, least) => {
      for (const part of parts) {
        if (part.getBoundingClientRect().width < least) continue;
        // A shadow inside a part, such as the lower edge of a plank, is the drawing's own.
        const own = getComputedStyle(part)
          .boxShadow.split(/,(?![^(]*\))/)
          .filter((shadow) => shadow.includes("inset"));
        part.style.setProperty("box-shadow", own.join() || "none", "important");
        part.style.setProperty("filter", "none", "important");
      }
    }, CARD_SIZE.width * FRAME);
    await page.waitForTimeout(SETTLE_MS);
    const shot = await page.screenshot({ omitBackground: true });
    await page.close();
    const drawing = await sharp(shot).trim().toBuffer();
    await sharp(drawing)
      .resize({ width: MAX_WIDTH, withoutEnlargement: true })
      .webp({ quality: QUALITY })
      .toFile(path.join(OUT, `${slug}.webp`));
    process.stdout.write(`${slug}.webp written\n`);
  }
} finally {
  await browser.close();
}
