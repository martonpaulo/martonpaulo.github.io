// Renders the built site in Chromium, WebKit and Firefox and fails when one of them breaks the
// frame every page shares (#76):
//
// - the navigation is not fully inside the window at --space-3 from its top, at the top, middle or
//   bottom of a page;
// - with the page at its top, the navigation covers a heading, a paragraph or the filter row;
// - a page can scroll sideways;
// - the ambient light is not painted on both sides of the navigation on the home page, on a phone
//   at a pixel ratio of 3 and a desktop at 2: WebKit skipped it on the phone while the light was a
//   `filter: blur()`.
//
//   node scripts/engines-check.mjs dist [chromium|webkit|firefox]
//
// The Validate workflow runs every engine on GitHub's runners; on the Mac, name the one engine being
// debugged, so the full matrix does not load the machine.
//
// The navigation part does not reproduce the iPhone fault #76 reported: Playwright's WebKit scrolls
// on the main thread, not on iOS Safari's scrolling thread, and it passed on the sticky bar too. It
// keeps the bar's place, its overlap and the page's width the same in every engine.
//
// It drives Playwright's own build of each engine (`pnpm exec playwright-core install chromium
// webkit firefox`), headless, against a local server of the build; nothing reaches the screen.
// shortcut: WebKit applies the page's `upgrade-insecure-requests` to the local http server, so its
// images do not load here; the frame checks hold since every image carries its size. Serve the build
// over https before adding a check that looks at an image in WebKit.
// The functions passed to evaluate() run in the page, where these are its globals.
/* global document, getComputedStyle, window, innerHeight, requestAnimationFrame */
import { existsSync } from "node:fs";
import { join } from "node:path";

import sharp from "sharp";

import { ENGINES, launchEngine, openBuilt } from "./lib/browser.mjs";
import { exitOnFailures } from "./lib/failures.mjs";
import { serveDist } from "./lib/serve-dist.mjs";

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
/** The home page, the project list, the about page and one project page. */
const PAGES = ["/", "/projects/", "/about/", "/workbench/"];
/** Where a page is scrolled to, as a share of how far it can scroll. */
const SCROLLS = { top: 0, middle: 0.5, bottom: 1 };
/** What the navigation must leave visible when the page is at its top. */
const CONTENT = "main h1, main h2, main h3, main p, .work-filters";
/** Layout positions are whole or half pixels; anything above this is a real move. */
const TOLERANCE = 0.5;
/** Where the light must show: a phone at an iPhone's pixel ratio and a desktop at a Retina one. */
const LIGHT_SIZES = [
  { width: 390, height: 844, deviceScaleFactor: 3 },
  { width: 1280, height: 800, deviceScaleFactor: 2 },
];
/**
 * How far each side of the navigation, one disc's side, must move from the page colour on its
 * strongest channel, on 0 to 255: a painted light moves it by over 25, a skipped disc by under 5.
 */
const LIGHT_MIN = 12;

/** The colour channels of a pixel, red, green and blue, before its alpha. */
const RGB = 3;

/** Waits until the page has laid out and painted what the last change asked for. */
const settle = (page) =>
  page.evaluate(
    () => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))),
  );

/** The navigation's box, its intended top and the window, after scrolling to `share` of the page. */
async function measure(page, share) {
  await page.evaluate((to) => {
    const room = document.documentElement.scrollHeight - innerHeight;
    window.scrollTo({ left: 0, top: room * to, behavior: "instant" });
  }, share);
  await settle(page);
  return page.evaluate((selector) => {
    // The bar's intended edge is the --space-3 token, read apart from the bar's own `top`.
    const root = getComputedStyle(document.documentElement);
    const token = root.getPropertyValue("--space-3").trim();
    const edge = token.endsWith("rem")
      ? parseFloat(token) * parseFloat(root.fontSize)
      : parseFloat(token);
    const nav = document.querySelector(".nav").getBoundingClientRect();
    const box = (rect) => ({
      top: rect.top,
      bottom: rect.bottom,
      left: rect.left,
      right: rect.right,
    });
    const covered = [...document.querySelectorAll(selector)]
      .map((element) => ({ element, rect: element.getBoundingClientRect() }))
      .filter(({ rect }) => rect.width > 1 && rect.height > 1)
      .filter(
        ({ rect }) =>
          rect.top < nav.bottom &&
          rect.bottom > nav.top &&
          rect.left < nav.right &&
          rect.right > nav.left,
      )
      .map(({ element }) => `${element.localName} «${element.textContent.trim().slice(0, 24)}»`);
    return {
      nav: box(nav),
      intended: edge,
      height: innerHeight,
      width: document.documentElement.clientWidth,
      scrollWidth: document.documentElement.scrollWidth,
      covered,
    };
  }, CONTENT);
}

/** Problems with the navigation and the page's width at one scroll position, as sentences. */
function frameFailures(where, place, m) {
  const failures = [];
  if (Math.abs(m.nav.top - m.intended) > TOLERANCE)
    failures.push(`${where} ${place}: the navigation is at ${m.nav.top}px, not ${m.intended}px`);
  if (m.nav.bottom > m.height || m.nav.left < 0 || m.nav.right > m.width)
    failures.push(`${where} ${place}: the navigation leaves the window (${JSON.stringify(m.nav)})`);
  if (place === "top" && m.covered.length > 0)
    failures.push(`${where} top: the navigation covers ${m.covered.join(", ")}`);
  if (m.scrollWidth > m.width)
    failures.push(`${where}: the page is ${m.scrollWidth}px wide, the window ${m.width}px`);
  return failures;
}

/**
 * How far the light moves the colour beside the navigation at the top of the home page from the
 * page colour, on the strongest channel: one value for the left disc's side, one for the right.
 */
async function lightBand(browser, origin, size) {
  const { width, height, deviceScaleFactor } = size;
  const context = await browser.newContext({
    viewport: { width, height },
    deviceScaleFactor,
    reducedMotion: "reduce",
  });
  const page = await context.newPage();
  await openBuilt(page, origin, "/");
  await settle(page);
  const { background, nav } = await page.evaluate((rgb) => {
    const rect = document.querySelector(".nav").getBoundingClientRect();
    return {
      background: getComputedStyle(document.documentElement)
        .backgroundColor.match(/\d+/g)
        .slice(0, rgb)
        .map(Number),
      nav: { left: rect.left, right: rect.right, bottom: rect.bottom },
    };
  }, RGB);
  // The strips beside the navigation, as high as it reaches: nothing but the light is drawn there.
  const strips = [
    { x: 0, width: Math.floor(nav.left) },
    { x: Math.ceil(nav.right), width: width - Math.ceil(nav.right) },
  ];
  const moved = [];
  for (const { x, width: stripWidth } of strips) {
    const clip = { x, y: 0, width: stripWidth, height: Math.floor(nav.bottom) };
    const { channels } = await sharp(await page.screenshot({ clip })).stats();
    const mean = channels.slice(0, RGB).map((channel) => channel.mean);
    moved.push(Math.max(...mean.map((value, index) => Math.abs(value - background[index]))));
  }
  await context.close();
  return moved;
}

const { origin, close } = await serveDist(dist);
const failures = [];
try {
  for (const engine of only ? [only] : Object.keys(ENGINES)) {
    const browser = await launchEngine(engine);
    try {
      for (const size of SIZES) {
        const context = await browser.newContext({ viewport: size, reducedMotion: "reduce" });
        const page = await context.newPage();
        for (const path of PAGES) {
          await openBuilt(page, origin, path);
          await page.evaluate(() => document.fonts.ready.then(() => true));
          const where = `${engine} ${size.width}x${size.height} ${path}`;
          for (const [place, share] of Object.entries(SCROLLS))
            failures.push(...frameFailures(where, place, await measure(page, share)));
          // A page that can be scrolled sideways moves when asked to.
          await page.evaluate(() =>
            window.scrollTo({ left: document.documentElement.scrollWidth, behavior: "instant" }),
          );
          if ((await page.evaluate(() => window.scrollX)) !== 0)
            failures.push(`${where}: the page scrolls sideways`);
        }
        await context.close();
      }
      const light = [];
      for (const size of LIGHT_SIZES) {
        const moved = (await lightBand(browser, origin, size)).map(Math.round);
        const where = `${size.width}px at ${size.deviceScaleFactor}x`;
        light.push(`${where} ${moved.join("/")}`);
        moved.forEach((value, index) => {
          if (value < LIGHT_MIN)
            failures.push(
              `${engine} ${where}: no light ${["left", "right"][index]} of the navigation on / (${value})`,
            );
        });
      }
      process.stdout.write(
        `${engine}: ${SIZES.length} sizes, ${PAGES.length} pages; light ${light.join(", ")}\n`,
      );
    } finally {
      await browser.close();
    }
  }
} finally {
  close();
}

exitOnFailures(failures);
process.stdout.write("engines-check: pass\n");
