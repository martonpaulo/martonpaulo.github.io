// The list the deploy job sends to IndexNow (#108).
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { test } from "node:test";

import { KEY_PATH, locations, payload } from "../scripts/indexnow.mjs";

const SITE = "https://example.com";

test("the sitemap's locations become the URL list, once each, on the site's own host", () => {
  const xml = `<urlset><url><loc>${SITE}/</loc></url><url><loc>${SITE}/about/</loc></url>
    <url><loc>${SITE}/</loc></url><url><loc>https://other.example.org/x/</loc></url></urlset>`;
  assert.deepEqual(payload(SITE, "k", locations(xml)), {
    host: "example.com",
    key: "k",
    keyLocation: `${SITE}/${KEY_PATH}`,
    urlList: [`${SITE}/`, `${SITE}/about/`],
  });
});

test("the key file holds one key in IndexNow's format", async () => {
  const key = await readFile(new URL(`../public/${KEY_PATH}`, import.meta.url), "utf8");
  assert.match(key, /^[a-zA-Z0-9-]{8,128}\n?$/);
});
