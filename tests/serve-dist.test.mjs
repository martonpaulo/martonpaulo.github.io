// scripts/lib/serve-dist.mjs: the file a request names in a build, and the type it is served with,
// shared by the http server and the https routing of the engines check (#81).
import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";

import { contentType, distFile } from "../scripts/lib/serve-dist.mjs";

const dist = mkdtempSync(join(tmpdir(), "serve-dist-"));
mkdirSync(join(dist, "projects"));
writeFileSync(join(dist, "index.html"), "");
writeFileSync(join(dist, "projects", "index.html"), "");
writeFileSync(join(dist, "card art.webp"), "");

test("a folder is served by its index.html", () => {
  assert.equal(distFile(dist, "/projects/"), join(dist, "projects", "index.html"));
  assert.equal(distFile(dist, "/"), join(dist, "index.html"));
});

test("an encoded name is decoded, and a missing file is undefined", () => {
  assert.equal(distFile(dist, "/card%20art.webp"), join(dist, "card art.webp"));
  assert.equal(distFile(dist, "/gone.webp"), undefined);
});

test("a path cannot leave the build", () => {
  assert.equal(distFile(dist, "/../../etc/passwd"), undefined);
});

test("images carry their own type, so every engine draws them", () => {
  assert.equal(contentType("a.webp"), "image/webp");
  assert.equal(contentType("a.svg"), "image/svg+xml");
  assert.equal(contentType("a.unknown"), "application/octet-stream");
});
