// The public-page rules a page follows (#122): «Page | Site name» titles, and a product card that
// opens at full size with no script.
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { test } from "node:test";

import { pageTitle } from "../src/lib/pages.ts";

const site = { name: "Example Site", title: "Example Site, the home page" };

test("a page title names the page first, then the site, joined by a bar", () => {
  assert.equal(pageTitle(site, "About"), "About | Example Site");
});

test("the home page keeps the site's own title", () => {
  assert.equal(pageTitle(site), site.title);
});

// rule: PRJ-1
test("a project page's card links to its full-size file", async () => {
  const page = await readFile(new URL("../src/pages/[slug].astro", import.meta.url), "utf8");
  const figure = page.slice(page.indexOf('<figure class="project__card">'));
  assert.match(
    figure.slice(0, figure.indexOf("</figure>")),
    /<a href=\{card\.src\}[^>]*>\s*<Image/,
  );
});
