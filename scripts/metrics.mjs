// Records each current project's GitHub figures in db/projects.json as `metrics` (#43): the stars,
// downloads and closed issues its page and the Projects table show. The build reads only these
// recorded numbers and never the network, so the same data always gives the same pages.
//
//   GH_TOKEN=<token> node scripts/metrics.mjs
//
// It also records the whole site's figures in db/figures.json (#124): the projects he maintains, the
// issues closed in all of them, and the skills of Workbench, with the day they were counted. Only
// the totals are written, so no private repository is named.
//
// A token lets private repositories count; without one they cannot be read, and the script stops
// rather than write a zero it did not see.
import { mkdir, readdir, readFile, rm, writeFile } from "node:fs/promises";

import { CONTRIBUTION_LEVELS, CONTRIBUTION_MONTHS, monthsBefore } from "./lib/contributions.mjs";
import { isAppFile } from "./lib/metrics.mjs";
import { readProjects, writeProjects } from "./lib/projects-file.mjs";

/** GitHub's REST API. */
const API = "https://api.github.com/";
const PAGE = 100;
const FIGURES = new URL("../db/figures.json", import.meta.url);
/** The repository and folder that hold the Workbench skills, one folder each. */
const SKILLS = "repos/martonpaulo/workbench/contents/skills";
const LINKS = new URL("../db/links.json", import.meta.url);
const AVATARS = new URL("../src/assets/organizations/", import.meta.url);
/** Twice the 24 CSS px an organization's picture is drawn at. */
const AVATAR_SIZE = 48;
const MAINTAINED = `query ($cursor: String) {
  viewer {
    repositories(first: ${PAGE}, after: $cursor, ownerAffiliations: OWNER, isFork: false, isArchived: false) {
      pageInfo { hasNextPage endCursor }
      nodes { issues(states: CLOSED) { totalCount } }
    }
  }
}`;
const BY_REPOSITORY = [
  "commitContributionsByRepository",
  "issueContributionsByRepository",
  "pullRequestContributionsByRepository",
  "pullRequestReviewContributionsByRepository",
];
// The account by its login, not the token's viewer, so any token reads the same public calendar.
const CALENDAR = `query ($login: String!, $from: DateTime!, $to: DateTime!) {
  user(login: $login) {
    contributionsCollection(from: $from, to: $to) {
      contributionCalendar {
        totalContributions
        weeks { contributionDays { date contributionCount contributionLevel } }
      }
      ${BY_REPOSITORY.map(
        (field) => `${field}(maxRepositories: ${PAGE}) {
        contributions { totalCount }
        repository { owner { __typename login avatarUrl(size: ${AVATAR_SIZE}) } }
      }`,
      ).join("\n      ")}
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

/** The data of one GraphQL query, or a stop that names what could not be read. */
async function graphql(what, query, variables) {
  const response = await fetch(`${API}graphql`, {
    method: "POST",
    headers,
    body: JSON.stringify({ query, variables }),
  });
  const { data } = response.ok ? await response.json() : {};
  if (!data) stop(what, response.status);
  return data;
}

/**
 * Every repository the token's owner maintains, his own, no fork and nothing archived, and the issues
 * closed in all of them. One GraphQL query reads both; the search API allows too few requests.
 */
async function maintained() {
  let projects = 0;
  let closed = 0;
  for (let cursor = null; ;) {
    const data = await graphql("the list of repositories", MAINTAINED, { cursor });
    const { nodes, pageInfo } = data.viewer.repositories;
    projects += nodes.length;
    for (const { issues } of nodes) closed += issues.totalCount;
    if (!pageInfo.hasNextPage) return { projects, closedIssues: closed };
    cursor = pageInfo.endCursor;
  }
}

/**
 * The contribution calendar of the last CONTRIBUTION_MONTHS months, one count and one GitHub level
 * per day from `from`, and the organizations contributed to, most contributions first. Each
 * organization's picture is saved beside the others, and a picture no longer listed is removed.
 */
async function contributions(today) {
  const links = JSON.parse(await readFile(LINKS, "utf8"));
  const login = new URL(links.find(({ id }) => id === "github").url).pathname.split("/")[1];
  const from = monthsBefore(today, CONTRIBUTION_MONTHS);
  const { user } = await graphql("the contribution calendar", CALENDAR, {
    login,
    from: `${from}T00:00:00Z`,
    to: `${today}T23:59:59Z`,
  });
  const collection = user.contributionsCollection;
  const days = collection.contributionCalendar.weeks.flatMap((week) => week.contributionDays);
  const organizations = new Map();
  for (const field of BY_REPOSITORY) {
    for (const { contributions: done, repository } of collection[field]) {
      const { __typename, login: name, avatarUrl } = repository.owner;
      if (__typename !== "Organization") continue;
      const known = organizations.get(name) ?? { login: name, avatarUrl, count: 0 };
      known.count += done.totalCount;
      organizations.set(name, known);
    }
  }
  const listed = [...organizations.values()].sort((a, b) => b.count - a.count);
  await mkdir(AVATARS, { recursive: true });
  for (const { login: name, avatarUrl } of listed) {
    const picture = await fetch(avatarUrl);
    if (!picture.ok) stop(`the picture of ${name}`, picture.status);
    await writeFile(new URL(`${name}.png`, AVATARS), Buffer.from(await picture.arrayBuffer()));
  }
  const kept = new Set(listed.map(({ login: name }) => `${name}.png`));
  for (const file of await readdir(AVATARS)) {
    if (!kept.has(file)) await rm(new URL(file, AVATARS));
  }
  return {
    months: CONTRIBUTION_MONTHS,
    from: days[0].date,
    total: collection.contributionCalendar.totalContributions,
    counts: days.map((day) => day.contributionCount),
    levels: days.map((day) => CONTRIBUTION_LEVELS.indexOf(day.contributionLevel)),
    organizations: listed.map(({ login: name }) => name),
  };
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
const calendar = await contributions(at);
say(
  `contributions: ${calendar.total} since ${calendar.from}, ${calendar.organizations.join(", ")}`,
);
const figures = { at, ...(await maintained()), skills, contributions: calendar };
say(`all projects: ${JSON.stringify({ ...figures, contributions: calendar.total })}`);
await writeProjects(projects);
await writeFile(FIGURES, `${JSON.stringify(figures, null, 2)}\n`);
say("metrics recorded; run pnpm format to restore the file's wrapping");
