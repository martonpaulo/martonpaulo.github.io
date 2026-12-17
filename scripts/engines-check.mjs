// Renders the built site in Chromium, WebKit and Firefox and fails when one of them breaks the
// frame every page shares (#76):
//
// - a link of the header is cut by the window, or two of them overlap;
// - the header covers the page's title or its first words;
// - a page can scroll sideways;
// - a project's picture does not load, on the home page, in the Projects table or on its own page
//   (#81).
//
//   node scripts/engines-check.mjs dist [chromium|webkit|firefox]
//
// The Validate workflow runs every engine on GitHub's runners; on the Mac, name the one engine being
// debugged, so the full matrix does not load the machine.
//
// It drives Playwright's own build of each engine (`pnpm exec playwright-core install chromium
// webkit firefox`), headless; each request to an https origin is answered from the build inside the
// browser (routeDist), so the page's `upgrade-insecure-requests` holds as it does live and WebKit
// loads its images. Nothing reaches the screen or the network.
// The functions passed to evaluate() run in the page, where these are its globals.
/* global document, window, requestAnimationFrame */
import { existsSync } from "node:fs";
import { join } from "node:path";

import { ENGINES, launchEngine, openBuilt, scrollToMiddle } from "./lib/browser.mjs";
import { exitOnFailures } from "./lib/failures.mjs";
import { routeDist } from "./lib/serve-dist.mjs";

const [dist, only] = process.argv.slice(2);
if (!dist || !existsSync(join(dist, "index.html")) || (only && !(only in ENGINES))) {
  process.stderr.write(
    "usage: node scripts/engines-check.mjs <built site, e.g. dist> [chromium|webkit|firefox]\n",
  );
  process.exit(2);
}

/** Two phones, two tablets and two desktops, as the owner listed them. */
const SIZES = [
  { width: 375, height: 812 },
  { width: 390, height: 844 },
  { width: 768, height: 1024 },
  { width: 1024, height: 1366 },
  { width: 1280, height: 800 },
  { width: 1920, height: 1080 },
];
/** Each kind of page: the two addresses a project page can have are both here (src/lib/targets.ts). */
const PAGES = ["/", "/projects/", "/ai/", "/about/", "/workbench/", "/projects/meantime/"];
/**
 * The project pictures each page shows, which must load (#81); lazy past the first ones, so each is
 * scrolled to before it is read.
 */
const PROJECT_IMAGES = {
  "/": ".project-link__art img",
  "/projects/": ".project-table__picture img",
  "/projects/meantime/": ".project-header img",
};
/** How long one card image may take to load from the build, in milliseconds. */
const IMAGE_WAIT = 10_000;
/** What the header must leave visible when the page is at its top. */
const CONTENT = "main h1, main h2, main h3, main p";
/** Layout positions are whole or half pixels; anything above this is a real overlap. */
const TOLERANCE = 0.5;

/** Waits until the page has laid out and painted what the last change asked for. */
const settle = (page) =>
  page.evaluate(
    () => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))),
  );

/** The header's links, what they cover, and the page's width. */
async function measure(page) {
  await settle(page);
  return page.evaluate((selector) => {
    const box = (element) => {
      const { top, bottom, left, right } = element.getBoundingClientRect();
      return { top, bottom, left, right, name: element.textContent.trim() };
    };
    return {
      header: box(document.querySelector(".site-header")),
      links: [...document.querySelectorAll(".site-header a")].map(box),
      content: [...document.querySelectorAll(selector)]
        .map(box)
        .filter(({ left, right, top, bottom }) => right - left > 1 && bottom - top > 1),
      width: document.documentElement.clientWidth,
      scrollWidth: document.documentElement.scrollWidth,
    };
  }, CONTENT);
}

const overlap = (a, b) =>
  a.left < b.right - TOLERANCE &&
  b.left < a.right - TOLERANCE &&
  a.top < b.bottom - TOLERANCE &&
  b.top < a.bottom - TOLERANCE;

/** Problems with the header and the page's width, as sentences. */
function frameFailures(where, { header, links, content, width, scrollWidth }) {
  const failures = [];
  if (links.length === 0) failures.push(`${where}: no link in the header`);
  links.forEach((link, index) => {
    if (link.left < 0 || link.right > width || link.top < 0)
      failures.push(`${where}: the window cuts the header's link «${link.name}»`);
    for (const other of links.slice(index + 1))
      if (overlap(link, other))
        failures.push(`${where}: the links «${link.name}» and «${other.name}» overlap`);
  });
  for (const { name } of content.filter((element) => overlap(header, element)))
    failures.push(`${where}: the header covers «${name}»`);
  if (scrollWidth > width)
    failures.push(`${where}: the page is ${scrollWidth}px wide, the window ${width}px`);
  return failures;
}

/** One sentence per project image on the page that did not load, or one when there is none. */
async function imageFailures(page, where, selector) {
  const images = page.locator(selector);
  const count = await images.count();
  if (count === 0) return [`${where}: no project image (${selector})`];
  const failures = [];
  for (let index = 0; index < count; index += 1) {
    const image = images.nth(index);
    await scrollToMiddle(image);
    const { width, src } = await image.evaluate(
      (element, wait) =>
        new Promise((done) => {
          const read = () => done({ width: element.naturalWidth, src: element.currentSrc });
          if (element.complete) return read();
          element.addEventListener("load", read, { once: true });
          element.addEventListener("error", read, { once: true });
          setTimeout(read, wait);
        }),
      IMAGE_WAIT,
    );
    if (!(width > 0)) failures.push(`${where}: project image ${index + 1} did not load (${src})`);
  }
  return failures;
}

const failures = [];
for (const engine of only ? [only] : Object.keys(ENGINES)) {
  const browser = await launchEngine(engine);
  try {
    for (const size of SIZES) {
      const context = await browser.newContext({ viewport: size, reducedMotion: "reduce" });
      const origin = await routeDist(context, dist);
      const page = await context.newPage();
      for (const path of PAGES) {
        await openBuilt(page, origin, path);
        await page.evaluate(() => document.fonts.ready.then(() => true));
        const where = `${engine} ${size.width}x${size.height} ${path}`;
        failures.push(...frameFailures(where, await measure(page)));
        // A page that can be scrolled sideways moves when asked to.
        await page.evaluate(() =>
          window.scrollTo({ left: document.documentElement.scrollWidth, behavior: "instant" }),
        );
        if ((await page.evaluate(() => window.scrollX)) !== 0)
          failures.push(`${where}: the page scrolls sideways`);
        if (PROJECT_IMAGES[path])
          failures.push(...(await imageFailures(page, where, PROJECT_IMAGES[path])));
      }
      await context.close();
    }
    process.stdout.write(
      `${engine}: ${SIZES.length} sizes, ${PAGES.length} pages, project pictures on ${Object.keys(PROJECT_IMAGES).join(" ")}\n`,
    );
  } finally {
    await browser.close();
  }
}

exitOnFailures(failures);
process.stdout.write("engines-check: pass\n");
