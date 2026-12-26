// Counts the site's numbers again and publishes them only when a number changed (#126): the weekly
// pass of the owner's main computer runs it in this checkout, as the owner chose on 2026-12-17.
//
//   node scripts/figures-refresh.mjs
//
// It runs scripts/metrics.mjs, and when a number differs from the last commit, the day of the count
// left out, `pnpm validate`, then commits the counted files on `main` and pushes them, which deploys.
// No changed number, a failed count or a failed validation restores the counted files, so nothing
// changes, and a failure exits 1 with one line that says what failed. It needs a clean `main` that
// is level with `origin`, and a login that reads private repositories: GH_TOKEN, else the token of
// `gh auth login`, given only to the count.
import { spawnSync } from "node:child_process";
import { readFile } from "node:fs/promises";

import { COMPARED, COUNTED, refresh, SUBJECT } from "./lib/figures-refresh.mjs";

const ROOT = new URL("..", import.meta.url);
const say = (line) => process.stdout.write(`${line}\n`);
const warn = (line) => process.stderr.write(`figures-refresh: ${line}\n`);

/** A command in the checkout, its output shown; its exit status, 1 when it could not start. */
function run(command, args, env = process.env) {
  const done = spawnSync(command, args, { cwd: ROOT, stdio: "inherit", env });
  return done.status ?? 1;
}

/** A command's output, or null when it failed. */
function output(command, args) {
  const done = spawnSync(command, args, { cwd: ROOT, encoding: "utf8" });
  return done.status === 0 ? done.stdout.trim() : null;
}

function ready() {
  if (output("git", ["branch", "--show-current"]) !== "main") return "it is not on main";
  if (output("git", ["status", "--porcelain"]) !== "") return "it has changes of its own";
  if (run("git", ["pull", "--ff-only", "--quiet", "origin", "main"]) !== 0) {
    return "main could not be brought level with origin";
  }
  if (output("git", ["rev-list", "--count", "origin/main..HEAD"]) !== "0") {
    return "main has commits that origin lacks";
  }
  return "";
}

function count() {
  const token = process.env.GH_TOKEN ?? process.env.GITHUB_TOKEN ?? output("gh", ["auth", "token"]);
  if (!token) {
    warn("no login: set GH_TOKEN or run gh auth login");
    return 1;
  }
  return run("node", ["scripts/metrics.mjs"], { ...process.env, GH_TOKEN: token });
}

process.exitCode = await refresh({
  ready,
  committed: (path) => output("git", ["show", `HEAD:${path}`]),
  current: (path) => readFile(new URL(path, ROOT), "utf8"),
  count,
  format: () => run("pnpm", ["exec", "prettier", "--write", ...COMPARED]),
  validate: () => run("pnpm", ["validate"]),
  commit: () =>
    run("git", ["add", "--all", "--", ...COUNTED]) ||
    run("git", ["commit", "--quiet", "-m", SUBJECT, "--", ...COUNTED]),
  push: () => run("git", ["push", "--quiet", "origin", "main"]),
  restore: () => {
    run("git", ["restore", "--source=HEAD", "--staged", "--worktree", "--", ...COUNTED]);
    // A picture of a new organization is a file that HEAD lacks.
    run("git", ["clean", "--force", "--quiet", "--", ...COUNTED]);
  },
  say,
  warn,
});
