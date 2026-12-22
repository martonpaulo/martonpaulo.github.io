// Renders the built site in Chrome and fails when the layout breaks:
//
// - the content's left edge differs between a short page and a long one, which happens when only
//   the long one shows a scrollbar and the page's width changes with it (#43);
// - a page's title does not start at the one left edge every page shares (#124);
// - a page is wider than its window, from the narrowest phone to a small desktop (#43);
// - the address at the end of a page runs past the right gutter (#129);
// - the biography on Experience, stacked on a phone, breaks in two (#129);
// - a project's picture leaves its box: a tile on the home page, a cell of the Projects table (#124);
// - a page moves while it loads: its pictures and scripts are held back, and what they bring must
//   find its room already kept (#124);
// - the underline of a hovered link reaches its external-link symbol, which is never
//   underlined (#67): the arrow's box is drawn with the arrow's own ink hidden, once as it is and
//   once with every underline turned off, and the two must match.
//
//   node scripts/layout-check.mjs dist
//
// It drives Chrome through playwright-core (scripts/lib/browser.mjs picks the installed one), headless,
// in a fresh profile, against a local server of the build; nothing reaches the screen.
// The functions passed to evaluate() run in the page, where these are its globals.
/* global document, innerHeight, window */
import { existsSync } from "node:fs";
import { readdir, readFile } from "node:fs/promises";
import { join, relative } from "node:path";

import sharp from "sharp";

import { launchChrome, openBuilt, scrollToMiddle } from "./lib/browser.mjs";
import { exitOnFailures } from "./lib/failures.mjs";
import { serveDist } from "./lib/serve-dist.mjs";

const dist = process.argv[2];
if (!dist || !existsSync(join(dist, "index.html"))) {
  process.stderr.write("usage: node scripts/layout-check.mjs <built site, e.g. dist>\n");
  process.exit(2);
}

/** Desktop, tablet and phones: the widths the owner compared, and the narrowest one served. */
const VIEWPORTS = [
  { name: "desktop", width: 1440, height: 900 },
  { name: "tablet", width: 768, height: 1024 },
  { name: "phone", width: 375, height: 812 },
  { name: "small phone", width: 320, height: 640 },
];
/** Widths at which no page may be wider than the window (#43): phones, a tablet, small desktops. */
const PAGE_WIDTHS = [320, 375, 414, 768, 1024, 1280];
const PAGE_HEIGHT = 812;
/** A short page and one far longer, both under the same layout. */
const SHORT_PAGE = "/404.html";
const LONG_PAGE = "/projects/earlier/";
/** Layout positions are whole or half pixels; anything above this is a real move. */
const TOLERANCE = 0.5;

/** How long each picture and script is held back, so what moves when it comes does move. */
const HOLD_MS = 300;
/** What a page may move while it loads (cumulative layout shift): half of what Google calls good. */
const MAX_SHIFT = 0.05;

/** The pages with external links whose arrow must never be underlined (#67). */
const ARROW_PAGES = ["/", "/projects/meantime/", LONG_PAGE];
/** The page whose biography is one text in two columns. */
const BIOGRAPHY_PAGE = "/about/";
/** The boxes that hold a project's picture, by the page that shows them (#124). */
const PICTURES = { "/": ".project-link__art", "/projects/": ".project-table__picture" };
/** The symbol after an external link's name: a hidden, drawn box inside the link. */
const ARROW = 'a [class$="__arrow"]';
/** Pixels below the arrow's box that an underline offset can reach. */
const UNDERLINE_REACH = 6;
/**
 * How far, on 0 to 255, one channel of a pixel may change between two shots of the same arrow: a
 * repaint can move a pixel by one level (#76), while an underline moves its pixels by far more.
 */
const DITHER = 2;

/** Whether two PNG shots of one box differ by no more than a repaint's dithering. */
async function sameInk(first, second) {
  const [a, b] = await Promise.all([first, second].map((png) => sharp(png).raw().toBuffer()));
  if (a.length !== b.length) return false;
  return a.every((value, index) => Math.abs(value - b[index]) <= DITHER);
}

/** Every page of the build, as the path a visitor requests; a redirect page is not a page. */
async function builtPages(root) {
  const entries = (await readdir(root, { recursive: true })).filter((e) => e.endsWith(".html"));
  const isRedirect = async (entry) =>
    (await readFile(join(root, entry), "utf8")).includes('http-equiv="refresh"');
  const redirects = new Set();
  for (const entry of entries) if (await isRedirect(entry)) redirects.add(entry);
  return entries
    .filter((entry) => !redirects.has(entry))
    .map((entry) => `/${relative(".", entry).replace(/index\.html$/, "")}`)
    .sort();
}

const { origin, close } = await serveDist(dist);

const failures = [];
const pages = await builtPages(dist);
// Headless Chrome hides scrollbars by default, which would hide the very jump this checks.
const browser = await launchChrome({
  ignoreDefaultArgs: ["--hide-scrollbars"],
});
try {
  for (const viewport of VIEWPORTS) {
    const page = await browser.newPage({ viewport, reducedMotion: "reduce" });
    const visit = (path) => openBuilt(page, origin, path);
    const left = async (path) => {
      await visit(path);
      return page.locator("h1").evaluate((title) => title.getBoundingClientRect().left);
    };

    // A window just taller than the short page, so it needs no scrollbar while the long one does.
    await visit(SHORT_PAGE);
    const fits = await page.evaluate(() => document.documentElement.scrollHeight + 100);
    await page.setViewportSize({ width: viewport.width, height: fits });
    const short = await left(SHORT_PAGE);
    const long = await left(LONG_PAGE);
    const tall = await page.evaluate(() => document.documentElement.scrollHeight > innerHeight);
    if (!tall)
      failures.push(`${viewport.name}: ${LONG_PAGE} fits the window, so it proves nothing`);
    await page.setViewportSize(viewport);
    if (Math.abs(short - long) > TOLERANCE) {
      failures.push(
        `${viewport.name}: content starts at ${short}px on ${SHORT_PAGE}, ${long}px on ${LONG_PAGE}`,
      );
    }

    for (const path of pages) {
      const edge = await left(path);
      if (Math.abs(edge - short) > TOLERANCE)
        failures.push(`${viewport.name}: the title of ${path} starts at ${edge}px, not ${short}px`);
    }

    process.stdout.write(`${viewport.name}: content edge ${short}px\n`);
    await page.close();
  }

  // No page is wider than its window: a wider one scrolls sideways when a link beyond the edge takes
  // focus, even where overflow-x: clip hides it from the pointer. And no picture leaves its box.
  const page = await browser.newPage({
    viewport: { width: PAGE_WIDTHS[0], height: PAGE_HEIGHT },
    reducedMotion: "reduce",
  });
  let pictures = 0;
  for (const width of PAGE_WIDTHS) {
    await page.setViewportSize({ width, height: PAGE_HEIGHT });
    for (const path of pages) {
      await openBuilt(page, origin, path);
      const [scroll, client] = await page.evaluate(() => [
        document.documentElement.scrollWidth,
        document.documentElement.clientWidth,
      ]);
      if (scroll > client)
        failures.push(`${width}px: ${path} is ${scroll}px wide, the window ${client}px`);
      const past = await page
        .locator(".footer__mail")
        .evaluate(
          (line) =>
            line.querySelector("a").getBoundingClientRect().right -
            line.getBoundingClientRect().right,
        );
      if (past > TOLERANCE)
        failures.push(`${width}px: ${path}: the address runs ${past}px past the gutter`);
      if (path === BIOGRAPHY_PAGE && width === PAGE_WIDTHS[0]) {
        const gaps = await page.locator(".split--text .lede").evaluateAll((found) => {
          const boxes = found.map((paragraph) => paragraph.getBoundingClientRect());
          return boxes.slice(1).map((box, index) => box.top - boxes[index].bottom);
        });
        if (gaps.length === 0 || Math.max(...gaps) - Math.min(...gaps) > TOLERANCE)
          failures.push(`${width}px: ${path}: uneven biography paragraphs, ${gaps.join(", ")}px`);
      }
      if (!PICTURES[path]) continue;
      const boxes = await page.locator(PICTURES[path]).evaluateAll(
        (found, slack) =>
          found.map((box) => {
            const [outer, inner] = [box, box.querySelector("img")].map((part) =>
              part.getBoundingClientRect(),
            );
            const inside =
              inner.left >= outer.left - slack &&
              inner.right <= outer.right + slack &&
              inner.top >= outer.top - slack &&
              inner.bottom <= outer.bottom + slack;
            return { inside, src: box.querySelector("img").getAttribute("src") };
          }),
        TOLERANCE,
      );
      if (boxes.length === 0) failures.push(`${width}px: ${path}: no ${PICTURES[path]}`);
      pictures += boxes.length;
      for (const { src } of boxes.filter(({ inside }) => !inside))
        failures.push(`${width}px: ${path}: the picture ${src} leaves its box`);
    }
  }
  process.stdout.write(
    `pages: ${pages.length} at ${PAGE_WIDTHS.join(", ")}px, ${pictures} pictures in their boxes\n`,
  );
  await page.close();

  // Nothing moves when a picture or a script arrives late.
  for (const viewport of [VIEWPORTS[0], VIEWPORTS[2]]) {
    const context = await browser.newContext({ viewport, reducedMotion: "reduce" });
    await context.route(/\/_astro\/.*\.(js|webp|png|svg)$/, async (route) => {
      await new Promise((resolve) => setTimeout(resolve, HOLD_MS));
      await route.continue();
    });
    await context.addInitScript(() => {
      window.moved = [];
      new PerformanceObserver((list) => {
        for (const { value, sources } of list.getEntries())
          window.moved.push({ value, what: sources.map(({ node }) => node?.className).join(", ") });
      }).observe({ type: "layout-shift", buffered: true });
    });
    for (const path of pages) {
      const late = await context.newPage();
      await late.goto(`${origin}${path}`, { waitUntil: "networkidle" });
      const moved = await late.evaluate(() => window.moved);
      const total = moved.reduce((sum, { value }) => sum + value, 0);
      if (total > MAX_SHIFT)
        failures.push(
          `${viewport.name}: ${path} moves by ${total.toFixed(3)} while it loads (${moved.map(({ what }) => what).join("; ")})`,
        );
      await late.close();
    }
    await context.close();
  }
  process.stdout.write(`loading: ${pages.length} pages keep their place\n`);

  // An external link's arrow is never underlined, at rest or under the pointer (#67).
  const arrowPage = await browser.newPage({ viewport: VIEWPORTS[0], reducedMotion: "reduce" });
  let arrows = 0;
  for (const path of ARROW_PAGES) {
    await openBuilt(arrowPage, origin, path);
    const marks = arrowPage.locator(ARROW);
    for (let index = 0; index < (await marks.count()); index += 1) {
      const arrow = marks.nth(index);
      // One behind a closed choice shows on another page's own look of the same link.
      if (!(await arrow.isVisible())) continue;
      const link = arrow.locator("xpath=ancestor::a[1]");
      await scrollToMiddle(arrow);
      await link.hover();
      await arrow.evaluate((mark) => mark.style.setProperty("color", "transparent", "important"));
      const box = await arrow.boundingBox();
      const clip = { ...box, height: box.height + UNDERLINE_REACH };
      const shot = () => arrowPage.screenshot({ clip, animations: "disabled" });
      const hovered = await shot();
      await link.evaluate((anchor) => {
        for (const part of [anchor, ...anchor.querySelectorAll("*")])
          part.style.setProperty("text-decoration-line", "none", "important");
      });
      if (!(await sameInk(hovered, await shot())))
        failures.push(
          `${path}: the arrow of «${(await link.innerText()).trim().split("\n")[0]}» is underlined on hover`,
        );
      await arrowPage.reload({ waitUntil: "load" });
      arrows += 1;
    }
  }
  if (arrows === 0) failures.push(`no external-link arrow found on ${ARROW_PAGES.join(", ")}`);
  process.stdout.write(`arrows: ${arrows} on ${ARROW_PAGES.join(", ")}\n`);
  await arrowPage.close();
} finally {
  await browser.close();
  close();
}

exitOnFailures(failures);
process.stdout.write("layout-check: pass\n");
