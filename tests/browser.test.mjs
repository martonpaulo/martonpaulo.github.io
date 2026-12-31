// scripts/lib/browser.mjs: the page checks find a Chrome on a Mac whose only one is Chrome for
// Testing, with or without $SKD_CHROME.
import assert from "node:assert/strict";
import { test } from "node:test";

import { chromePath } from "../scripts/lib/browser.mjs";

const TESTING = /Google Chrome for Testing\.app/;

test("an installed Google Chrome wins", () => {
  assert.equal(
    chromePath({ SKD_CHROME: "/opt/chrome" }, () => true),
    "/opt/google/chrome/chrome",
  );
});

test("$SKD_CHROME wins over Chrome for Testing", () => {
  assert.equal(
    chromePath({ SKD_CHROME: "/opt/chrome" }, (path) => TESTING.test(path)),
    "/opt/chrome",
  );
});

test("without $SKD_CHROME, an installed Chrome for Testing is used", () => {
  assert.match(
    chromePath({}, (path) => TESTING.test(path)),
    TESTING,
  );
});

test("with neither, there is no path and the channel's error stands", () => {
  assert.equal(
    chromePath({}, () => false),
    undefined,
  );
});
