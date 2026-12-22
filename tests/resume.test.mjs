// The résumé the site offers (#129): the exact file the owner approved, at one address, with one
// button on the home page and one on Experience.
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { existsSync } from "node:fs";
import { readFile } from "node:fs/promises";
import { test } from "node:test";

const root = new URL("../", import.meta.url);
const read = (path) => readFile(new URL(path, root), "utf8");
const { resume } = JSON.parse(await read("db/site.json"));

/** Change it only for a file the owner approved, after reading its text against rule CNT-7. */
const APPROVED_SHA256 = "04f5ace1a27a82f91722562736f78f9743517c9dfa40ca654703877fc1cbd364";

// rule: CNT-7
test("the résumé is the file the owner approved", async () => {
  const file = await readFile(new URL(`public${resume.path}`, root));
  assert.equal(createHash("sha256").update(file).digest("hex"), APPROVED_SHA256);
});

// The recognition of January 2026 was not for the agent toolkit, which came later, so the texts
// about the toolkit never name it; it stands alone in the Recognition list.
test("only the Recognition list names the ITX recognition", async () => {
  const { recognition, ...person } = JSON.parse(await read("db/person.json"));
  assert.ok(recognition.some(({ name }) => name === "ITX recognition for innovation"));
  const others = `${await read("db/copy.json")}${JSON.stringify(person)}`;
  assert.doesNotMatch(others, /recogni[sz]ed me|innovation/i);
});

// `pnpm validate` tests before it builds, so this part runs only when a build is present.
test(
  "the home page and Experience each link the résumé once",
  { skip: !existsSync(new URL("dist/index.html", root)) && "no build in dist/" },
  async () => {
    for (const path of ["dist/index.html", "dist/about/index.html"]) {
      const links = (await read(path)).split(`href="${resume.path}"`).length - 1;
      assert.equal(links, 1, path);
    }
  },
);
