// The footer's Report a bug link (#80): it opens this repository's bug form with its title filled, and
// the form carries every field id the shared form of workbench#2406 declares, so one prefilled URL
// shape fills the same fields in every public repository.
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { test } from "node:test";

import { BUG_FORM, reportBugUrl } from "../src/lib/links.ts";

const site = JSON.parse(await readFile(new URL("../db/site.json", import.meta.url), "utf8"));
const copy = JSON.parse(await readFile(new URL("../db/copy.json", import.meta.url), "utf8"));
const form = await readFile(
  new URL(`../.github/ISSUE_TEMPLATE/${BUG_FORM}`, import.meta.url),
  "utf8",
);

// The field ids of the shared form, skills/bench-setup/assets/issue-forms/bug_report.yml in
// martonpaulo/workbench, which this repository cannot read at test time.
const SHARED_FIELDS = ["what-happened", "expected", "steps", "version", "system"];
const declared = new Set(
  [...form.matchAll(/^\s*(?:-\s+)?id:\s*['"]?([\w-]+)/gm)].map((match) => match[1]),
);

test("the Report a bug link opens this repository's bug form with the product's name as its title", () => {
  const url = new URL(reportBugUrl(site.repository, copy.contact.reportTitle));
  assert.equal(`${url.origin}${url.pathname}`, `${site.repository}/issues/new`);
  assert.equal(url.searchParams.get("template"), BUG_FORM);
  assert.equal(url.searchParams.get("title"), "Portfolio: ");
  assert.match(
    url.search,
    /title=Portfolio%3A%20$/,
    "a space is written %20, as the standard's URL shape",
  );
  // Every other parameter fills a field of the form by its id; the site knows none, so there is none.
  for (const key of url.searchParams.keys()) {
    if (key !== "template" && key !== "title")
      assert.ok(declared.has(key), `${key} is a field id of the form`);
  }
});

test("the bug form declares every shared field id", () => {
  assert.deepEqual(
    SHARED_FIELDS.filter((id) => !declared.has(id)),
    [],
  );
});
