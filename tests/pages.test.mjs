// The public-page rule a page follows (#122): «Page | Site name» titles.
import assert from "node:assert/strict";
import { test } from "node:test";

import { pageTitle } from "../src/lib/pages.ts";

const site = { name: "Example Site", title: "Example Site, the home page" };

test("a page title names the page first, then the site, joined by a bar", () => {
  assert.equal(pageTitle(site, "About"), "About | Example Site");
});

test("the home page keeps the site's own title", () => {
  assert.equal(pageTitle(site), site.title);
});
