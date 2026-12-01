// robots.txt lets every search engine and answer engine read the site (#105). A crawler blocked by
// name drops the site from that engine's answers, so no agent may be refused the whole site.
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { test } from "node:test";

const robots = await readFile(new URL("../public/robots.txt", import.meta.url), "utf8");

/** Each group's agents and the paths it disallows, as RFC 9309 reads them. */
function groups(text) {
  const parsed = [];
  let current = null;
  for (const raw of text.split("\n")) {
    const [field, ...rest] = raw.replace(/#.*/, "").split(":");
    const key = field.trim().toLowerCase();
    const value = rest.join(":").trim();
    if (key === "user-agent") {
      if (!current || current.rules) parsed.push((current = { agents: [], disallow: [] }));
      current.agents.push(value);
      current.rules = false;
    } else if (current && (key === "disallow" || key === "allow")) {
      current.rules = true;
      if (key === "disallow") current.disallow.push(value);
    }
  }
  return parsed;
}

const blocksAll = (group) => group.disallow.some((path) => path === "/" || path === "/*");

test("the parser reads a refused agent", () => {
  const [, refused] = groups("User-agent: *\nAllow: /\n\nUser-agent: GPTBot\nDisallow: /\n");
  assert.deepEqual(refused.agents, ["GPTBot"]);
  assert.ok(blocksAll(refused));
});

// rule: HST-11
test("robots.txt refuses no agent the whole site", () => {
  const refused = groups(robots).filter(blocksAll);
  assert.deepEqual(refused.map((group) => group.agents).flat(), []);
  assert.ok(
    groups(robots).some((group) => group.agents.includes("*")),
    "no group for every agent",
  );
});
