// /.well-known/security.txt carries the fields RFC 9116 and the URL standard ask for (#119).
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { test } from "node:test";

import { SECURITY_TXT_DAYS, securityTxt } from "../src/lib/security.ts";

const input = {
  siteUrl: "https://example.com",
  contact: "mailto:security@example.com",
  policy: "https://example.com/policy",
  now: new Date("2026-01-01T00:00:00.123Z"),
};

const fields = (text) =>
  Object.fromEntries(
    text
      .trim()
      .split("\n")
      .map((line) => [line.slice(0, line.indexOf(":")), line.slice(line.indexOf(":") + 2)]),
  );

// rule: HST-12
test("security.txt names a contact, a policy and an expiry under a year ahead", () => {
  const parsed = fields(securityTxt(input));
  assert.equal(parsed.Contact, input.contact);
  assert.equal(parsed.Policy, input.policy);
  assert.equal(parsed.Canonical, "https://example.com/.well-known/security.txt");
  assert.match(parsed.Expires, /^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\dZ$/);
  const days = (Date.parse(parsed.Expires) - input.now.getTime()) / 86_400_000;
  assert.ok(days > 0 && days < 365, `Expires is ${days} days ahead`);
  assert.ok(Math.abs(days - SECURITY_TXT_DAYS) < 1);
});

test("security.txt refuses a contact that is not an address", () => {
  assert.throws(() => securityTxt({ ...input, contact: "https://example.com" }), /mailto/);
});

// Pages leaves dot folders out of its artifact unless asked, which would drop /.well-known/.
test("Deploy uploads the /.well-known/ folder", async () => {
  const deploy = await readFile(
    new URL("../.github/workflows/deploy.yml", import.meta.url),
    "utf8",
  );
  assert.match(deploy, /include-hidden-files: true/);
});
