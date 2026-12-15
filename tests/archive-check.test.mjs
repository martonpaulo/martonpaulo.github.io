// scripts/archive-check.mjs over a fixture archive: it passes when the folders and
// db/earlier.json agree, and names the folder that has no entry (#42).
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { after, test } from "node:test";

const script = new URL("../scripts/archive-check.mjs", import.meta.url).pathname;
const earlier = JSON.parse(readFileSync(new URL("../db/earlier.json", import.meta.url), "utf8"));

function run(folders) {
  const site = mkdtempSync(join(tmpdir(), "archive-site-"));
  try {
    for (const folder of folders) mkdirSync(join(site, folder));
    return spawnSync(process.execPath, [script, "--site", site], { encoding: "utf8" });
  } finally {
    rmSync(site, { recursive: true, force: true });
  }
}

// The real list has no planned entry once every project is archived, so the planned-entry tests
// read a copy of it with one (#75): the script's --earlier option points at that copy.
const fixtureDir = mkdtempSync(join(tmpdir(), "archive-earlier-"));
const withPlanned = join(fixtureDir, "earlier.json");
writeFileSync(
  withPlanned,
  JSON.stringify([
    ...earlier,
    {
      slug: "planned-fixture",
      project: "planned-fixture",
      planned: true,
      period: { from: 2026, to: 2026 },
    },
  ]),
);
after(() => rmSync(fixtureDir, { recursive: true, force: true }));
const plannedSlug = "planned-fixture";

const built = earlier.filter((entry) => !entry.planned).map((entry) => entry.slug);

// rule: PRJ-15
test("the archive and the list agree", () => {
  assert.equal(run(built).status, 0);
});

test("a folder with no entry fails and is named", () => {
  const result = run([...built, "new-exercise"]);
  assert.equal(result.status, 1);
  assert.match(result.stdout, /UNLISTED new-exercise/);
});

test("an entry with no folder that is not planned fails", () => {
  const result = run(built.slice(1));
  assert.equal(result.status, 1);
  assert.match(result.stdout, new RegExp(`MISSING ${built[0]}`));
});

// The live archive, as CI reads it when the private repository is refused: 200 at a folder,
// a 404 anywhere else, now that it is served off the Cloudflare proxy (#42, #75).
async function runLive(answer, { args = ["--live"], env = process.env } = {}) {
  const { createServer } = await import("node:http");
  const { spawn } = await import("node:child_process");
  const server = createServer((request, response) => {
    const slug = request.url.split("/")[1];
    response.writeHead(answer(slug), { location: "https://example.invalid/404/" }).end();
  });
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  const base = `http://127.0.0.1:${server.address().port}/`;
  try {
    const child = spawn(process.execPath, [script, ...args, "--base", base], { env });
    let stdout = "";
    child.stdout.on("data", (chunk) => (stdout += chunk));
    const status = await new Promise((resolve) => child.on("close", resolve));
    return { status, stdout };
  } finally {
    server.close();
  }
}

test("live: the archive and the list agree", async () => {
  const result = await runLive((slug) => (built.includes(slug) ? 200 : 404));
  assert.equal(result.status, 0, result.stdout);
  assert.match(result.stdout, /archive check OK, live/);
});

test("live: an entry whose folder answers 404 fails", async () => {
  const result = await runLive((slug) => (built.includes(slug) && slug !== built[0] ? 200 : 404));
  assert.equal(result.status, 1);
  assert.match(result.stdout, new RegExp(`MISSING ${built[0]}`));
});

test("live: a planned entry that already answers fails", async () => {
  const planned = plannedSlug;
  const result = await runLive((slug) => (built.includes(slug) || slug === planned ? 200 : 404), {
    args: ["--live", "--earlier", withPlanned],
  });
  assert.equal(result.status, 1);
  assert.match(result.stdout, new RegExp(`PLANNED ${planned}`));
});

test("live: an error answer fails and is never read as absent", async () => {
  const result = await runLive((slug) =>
    slug === built[0] ? 500 : built.includes(slug) ? 200 : 404,
  );
  assert.equal(result.status, 1);
  assert.match(result.stdout, new RegExp(`UNREAD ${built[0]}`));
  assert.doesNotMatch(result.stdout, /MISSING/);
});

test("a refused clone falls back to the live archive instead of crashing", async () => {
  // Points the archive's URL at a folder that does not exist, as CI's missing token does.
  const env = {
    ...process.env,
    GIT_CONFIG_COUNT: "1",
    GIT_CONFIG_KEY_0: "url./nonexistent-archive/.insteadOf",
    GIT_CONFIG_VALUE_0: "https://github.com/martonpaulo/",
  };
  const result = await runLive((slug) => (built.includes(slug) ? 200 : 404), { args: [], env });
  assert.equal(result.status, 0, result.stdout);
  assert.match(result.stdout, /not readable here/);
  assert.match(result.stdout, /archive check OK, live/);
});

// A clone that holds a folder the live archive does not publish yet, as when the archive's
// Cloudflare rule does not yet let a new folder through: the entry stays planned (#43).
function fixtureArchive(folders) {
  const root = mkdtempSync(join(tmpdir(), "archive-repo-"));
  const repo = join(root, "archive.git");
  const git = (...args) =>
    spawnSync("git", [
      "-C",
      repo,
      "-c",
      "user.name=Test",
      "-c",
      "user.email=test@example.invalid",
      ...args,
    ]);
  mkdirSync(repo);
  git("init", "-q");
  for (const folder of folders) {
    mkdirSync(join(repo, "site", folder), { recursive: true });
    writeFileSync(join(repo, "site", folder, "index.html"), "");
  }
  git("add", ".");
  git("commit", "-q", "--no-gpg-sign", "-m", "fixture");
  const env = {
    ...process.env,
    GIT_CONFIG_COUNT: "1",
    GIT_CONFIG_KEY_0: `url.file://${root}/.insteadOf`,
    GIT_CONFIG_VALUE_0: "https://github.com/martonpaulo/",
  };
  return { root, env };
}

test("clone: a folder whose live address answers 404 keeps its entry planned", async () => {
  const planned = plannedSlug;
  const { root, env } = fixtureArchive([...built, planned]);
  try {
    const served = (slug) => (built.includes(slug) ? 200 : 404);
    const kept = await runLive(served, { args: ["--earlier", withPlanned], env });
    assert.equal(kept.status, 0, kept.stdout);
    assert.match(kept.stdout, /archive check OK \(/);
    const hidden = await runLive((slug) => (slug === built[0] ? 404 : served(slug)), {
      args: ["--earlier", withPlanned],
      env,
    });
    assert.equal(hidden.status, 1);
    assert.match(
      hidden.stdout,
      new RegExp(`MISSING ${built[0]}: the archive repository has its folder`),
    );
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

// A cloud session that reaches neither source: every answer is an error, as the proxy's 403 (#72).
const unreachable = { ...process.env, GIT_CONFIG_COUNT: "1" };
const refusedClone = {
  GIT_CONFIG_KEY_0: "url./nonexistent-archive/.insteadOf",
  GIT_CONFIG_VALUE_0: "https://github.com/martonpaulo/",
};

test("neither source readable: skipped outside CI, told apart from an empty archive", async () => {
  const env = { ...unreachable, ...refusedClone };
  delete env.GITHUB_ACTIONS;
  const result = await runLive(() => 403, { args: [], env });
  assert.equal(result.status, 0, result.stdout);
  assert.match(result.stdout, /archive check SKIPPED: cannot read either source/);
  assert.doesNotMatch(result.stdout, /shows no folder/);
});

test("neither source readable: fails in CI", async () => {
  const env = { ...unreachable, ...refusedClone, GITHUB_ACTIONS: "true" };
  const result = await runLive(() => 403, { args: [], env });
  assert.equal(result.status, 1);
});

// A cloud gate sets CI=true but is not GitHub Actions, and reaches neither source (#118).
test("neither source readable: skipped in a cloud gate that sets CI", async () => {
  const env = { ...unreachable, ...refusedClone, CI: "true" };
  delete env.GITHUB_ACTIONS;
  const result = await runLive(() => 403, { args: [], env });
  assert.equal(result.status, 0, result.stdout);
  assert.match(result.stdout, /archive check SKIPPED/);
});

// Off the proxy no Cloudflare rule redirects a missing folder, so a redirect is no longer the
// archive's "absent" answer: it is read as an error, never as a folder that is not there (#75).
test("live: a redirect is never read as absent", async () => {
  const result = await runLive((slug) =>
    slug === built[0] ? 301 : built.includes(slug) ? 200 : 404,
  );
  assert.equal(result.status, 1);
  assert.match(result.stdout, /UNREAD \S+: \S+ answers 301/);
});
