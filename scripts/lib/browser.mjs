// One way to start headless Chrome for the scripts that render the built site
// (scripts/layout-check.mjs, scripts/state-check.mjs). It prefers the installed Google Chrome
// (where playwright-core's `chrome` channel looks), then the browser $SKD_CHROME names (Workbench's variable),
// then Chrome for Testing in /Applications, so a Mac whose only Chrome is Chrome for Testing runs
// the same checks without the variable. Each Chrome starts through Workbench's `bench-browser` where
// that is installed (test-browser.mjs).
import { existsSync } from "node:fs";

import { chromium, firefox, webkit } from "playwright-core";

import { testBrowser } from "./test-browser.mjs";

/** The three engines a visitor's browser runs on, as Playwright ships them (#76). */
export const ENGINES = { chromium, webkit, firefox };

/**
 * Launches Playwright's own build of `name` (chromium, webkit or firefox) headless; it throws
 * naming the install command when that build is missing.
 */
export async function launchEngine(name, options = {}) {
  try {
    const { args, ...rest } = options;
    const start = name === "chromium" ? testBrowser(chromium.executablePath(), { args }) : { args };
    return await ENGINES[name].launch({ headless: true, ...start, ...rest });
  } catch (error) {
    throw new Error(
      `${name} did not start; install the engines with \`pnpm exec playwright-core install chromium webkit firefox\``,
      { cause: error },
    );
  }
}

const TESTING_APP = "/Applications/Google Chrome for Testing.app";
const TESTING_BINARY = "Contents/MacOS/Google Chrome for Testing";
const CHROME_FOR_TESTING = `${TESTING_APP}/${TESTING_BINARY}`;

/** Where Google Chrome installs itself, on Linux and on macOS. */
const INSTALLED_CHROMES = [
  "/opt/google/chrome/chrome",
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
];

/** The browser to start: Google Chrome, else $SKD_CHROME, else Chrome for Testing. */
export function chromePath(env = process.env, exists = existsSync) {
  const installed = INSTALLED_CHROMES.find((path) => exists(path));
  if (installed) return installed;
  if (env.SKD_CHROME) return env.SKD_CHROME;
  return exists(CHROME_FOR_TESTING) ? CHROME_FOR_TESTING : undefined;
}

/** Launches Chrome headless with `options`; throws the `chrome` channel's error when none is found. */
export async function launchChrome({ args, ...options } = {}) {
  const program = chromePath();
  const start = program ? testBrowser(program, { args }) : { channel: "chrome", args };
  return chromium.launch({ headless: true, ...start, ...options });
}

/**
 * Scrolls `locator`'s element to the middle of the window at once. The navigation bar is fixed over
 * the top of the window (#76), so an element scrolled only until it shows can sit under the bar,
 * where a hover reaches the bar instead.
 */
export function scrollToMiddle(locator) {
  return locator.evaluate((element) =>
    element.scrollIntoView({ block: "center", inline: "nearest", behavior: "instant" }),
  );
}

/** Opens `path` of the build served at `origin` in `page`; throws when it does not answer 200. */
export async function openBuilt(page, origin, path) {
  const response = await page.goto(`${origin}${path}`, { waitUntil: "load" });
  if (!response?.ok()) throw new Error(`${path} answered ${response?.status()}`);
}
