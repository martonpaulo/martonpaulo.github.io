// Records each current project's GitHub figures in db/projects.json as `metrics` (#43): the stars,
// downloads and closed issues its page and the Projects table show. The build reads only these
// recorded numbers and never the network, so the same data always gives the same pages.
//
//   GH_TOKEN=<token> node scripts/metrics.mjs
//
// It also records the whole site's figures in db/figures.json (#124): the projects he maintains, the
// issues closed in all of them, the downloads of every project, and the skills of Workbench, with the day they were counted. Only
// the totals are written, so no private repository is named.
//
// A token lets private repositories count; without one they cannot be read, and the script stops
// rather than write a zero it did not see.
import { writeFile } from "node:fs/promises";

import { isAppFile } from "./lib/metrics.mjs";
import { readProjects, writeProjects } from "./lib/projects-file.mjs";

/** GitHub's REST API. */
const API = "https://api.github.com/";
const PAGE = 100;
const FIGURES = new URL("../db/figures.json", import.meta.url);
/** The repository and folder that hold the Workbench skills, one folder each. */
const SKILLS = "repos/martonpaulo/workbench/contents/skills";
const MAINTAINED = `query ($cursor: String) {
  viewer {
    repositories(first: ${PAGE}, after: $cursor, ownerAffiliations: OWNER, isFork: false, isArchived: false) {
      pageInfo { hasNextPage endCursor }
      nodes { issues(states: CLOSED) { totalCount } }
    }
  }
}`;
const token = process.env.GH_TOKEN ?? process.env.GITHUB_TOKEN;
const headers = {
  accept: "application/vnd.github+json",
  ...(token ? { authorization: `Bearer ${token}` } : {}),
};
const say = (line) => process.stdout.write(`${line}\n`);

function stop(what, status) {
  process.stderr.write(`${what}: GitHub answered ${status}; nothing written\n`);
  process.exit(1);
}

async function get(path) {
  const response = await fetch(`${API}${path}`, { headers });
  if (!response.ok) stop(path, response.status);
  return response;
}

/** The downloads of the app files of every release (#124). */
async function appDownloads(repo) {
  let downloads = 0;
  for (let page = 1; ; page += 1) {
    const list = await (await get(`repos/${repo}/releases?per_page=${PAGE}&page=${page}`)).json();
    const files = list.flatMap(({ assets }) => assets).filter(({ name }) => isAppFile(name));
    downloads += files.reduce((sum, file) => sum + file.download_count, 0);
    if (list.length < PAGE) return downloads;
  }
}

/** Closed issues, pull requests left out, of one repository. */
async function closedIssues(repo) {
  const query = encodeURIComponent(`repo:${repo} is:issue is:closed`);
  return (await (await get(`search/issues?q=${query}`)).json()).total_count;
}

/**
 * Every repository the token's owner maintains, his own, no fork and nothing archived, and the issues
 * closed in all of them. One GraphQL query reads both; the search API allows too few requests.
 */
async function maintained() {
  let projects = 0;
  let closed = 0;
  for (let cursor = null; ;) {
    const response = await fetch(`${API}graphql`, {
      method: "POST",
      headers,
      body: JSON.stringify({ query: MAINTAINED, variables: { cursor } }),
    });
    const { data } = response.ok ? await response.json() : {};
    if (!data) stop("the list of repositories", response.status);
    const { nodes, pageInfo } = data.viewer.repositories;
    projects += nodes.length;
    for (const { issues } of nodes) closed += issues.totalCount;
    if (!pageInfo.hasNextPage) return { projects, closedIssues: closed };
    cursor = pageInfo.endCursor;
  }
}

const projects = await readProjects();
const at = new Date().toISOString().slice(0, 10);
for (const project of projects.filter((p) => p.status !== "discontinued")) {
  const repo = await (await get(`repos/${project.repo}`)).json();
  const metrics = {
    stars: repo.stargazers_count,
    downloads: await appDownloads(project.repo),
    closedIssues: await closedIssues(project.repo),
    at,
  };
  say(`${project.slug}: ${JSON.stringify(metrics)}`);
  project.metrics = metrics;
}
// A folder is a skill; a linked one belongs to another repository and is not counted.
const skills = (await (await get(SKILLS)).json()).filter(({ type }) => type === "dir").length;
// The downloads of every project counted above, so the home page and the project pages agree (#125).
const downloads = projects.reduce((sum, project) => sum + (project.metrics?.downloads ?? 0), 0);
const figures = { at, ...(await maintained()), downloads, skills };
say(`all projects: ${JSON.stringify(figures)}`);
await writeProjects(projects);
await writeFile(FIGURES, `${JSON.stringify(figures, null, 2)}\n`);
say("metrics recorded; run pnpm format to restore the file's wrapping");
