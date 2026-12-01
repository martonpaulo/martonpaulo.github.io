// Checks the built site for what keeps Earlier work out of search (#42). Run after `pnpm build`.
//
//   node scripts/earlier-build-check.mjs [dist]
//
// The Earlier work tab and every project page it lists ask for noindex and are not in the
// sitemap; no page links the archive's root, which serves nothing; no current list names an
// Earlier work project; the home page and the Projects list follow the score (#43); a
// project with its own site has no page and every list leads to that site (#57); and no page links
// the repository of a project that has no public source link. Every indexed page's meta
// description keeps the length search engines show whole (#59). A subject folded into another
// leaves a redirect page that is not in the sitemap (#69). No footer links Earlier work (#68).
// Every page carries the security and referrer policies (#75). A project page shares its own card (#63).
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

import { descriptionLength } from "../src/lib/descriptions.ts";
import { shownFigures } from "../src/lib/figures.ts";
import { SHARE_IMAGE } from "../src/lib/pages.ts";
import { CONTENT_SECURITY_POLICY, REFERRER_POLICY } from "../src/lib/policies.ts";
import { homeProjects, rankedProjects } from "../src/lib/status.ts";
import {
  mergedInto,
  mergedSubjects,
  oldSubjectPath,
  projectSubjects,
  subjectPath,
} from "../src/lib/subjects.ts";
import { hasPage, pagePath, projectTarget } from "../src/lib/targets.ts";

const say = (line) => process.stdout.write(`${line}\n`);

const dist = process.argv[2] ?? "dist";
const read = (name) =>
  JSON.parse(readFileSync(new URL(`../db/${name}.json`, import.meta.url), "utf8"));
const [earlier, projects, site] = [read("earlier"), read("projects"), read("site")];
const NOINDEX = /<meta name="robots" content="noindex[^"]*"/;

const problems = [];
const page = (path) => {
  const file = join(dist, path, "index.html");
  if (!existsSync(file)) {
    problems.push(`MISSING ${path}`);
    return "";
  }
  return readFileSync(file, "utf8");
};

const unlisted = [
  "/projects/earlier/",
  ...earlier.filter((e) => e.project).map((e) => `/projects/${e.project}/`),
];
const sitemap = readdirSync(dist)
  .filter((name) => /^sitemap-\d+\.xml$/.test(name))
  .map((name) => readFileSync(join(dist, name), "utf8"))
  .join("\n");
if (!sitemap) problems.push("NO SITEMAP in " + dist);
const inSitemap = (path) => sitemap.includes(`<loc>${new URL(path, site.url)}</loc>`);
for (const path of unlisted) {
  if (!NOINDEX.test(page(path))) problems.push(`INDEXED ${path}: no noindex meta`);
  if (inSitemap(path)) problems.push(`IN SITEMAP ${path}`);
}

// Every subject tab is a listed page; a filter that matched part of a path once dropped Design (#43).
const subjectTabs = projectSubjects.map(subjectPath);
for (const path of subjectTabs) {
  if (!inSitemap(path)) problems.push(`NOT IN SITEMAP ${path}`);
}

// Every old subject address is an unlisted redirect page: a tab's to the tab at its new address
// (#70), a subject folded into Productivity's to Productivity's tab (#69).
const oldSubjects = [
  ...projectSubjects.map((subject) => [oldSubjectPath(subject), subjectPath(subject)]),
  ...mergedSubjects.map((subject) => [oldSubjectPath(subject), subjectPath(mergedInto)]),
];
for (const [path, target] of oldSubjects) {
  const html = page(path);
  if (!html.includes(`http-equiv="refresh" content="0;url=${target}"`))
    problems.push(`REDIRECT ${path}: does not lead to ${target}`);
  if (!NOINDEX.test(html)) problems.push(`INDEXED ${path}: no noindex meta`);
  if (inSitemap(path)) problems.push(`IN SITEMAP ${path}`);
}

// A row's kinds are one line of words joined by commas, never « · » (#61, #97).
for (const path of ["/projects/", "/projects/earlier/"]) {
  for (const [, kinds] of page(path).matchAll(/<p class="project-row__kinds"[^>]*>(.*?)<\/p>/g)) {
    if (kinds.includes("·")) problems.push(`DIVIDER ${path}: a row's kinds hold a « · »`);
  }
}
const ink = projects.find((p) => p.slug === "ink-tools");
const list = page("/projects/");
const inkAt = list.indexOf(`href="${projectTarget(ink).href}"`);
// Every platform on the kinds line, and only the year in the meta (#97).
const inkKindsLine =
  /<p class="project-row__kinds"[^>]*>(.*?)<\/p>/s.exec(list.slice(inkAt))?.[1] ?? "";
const inkKinds = inkKindsLine.split(", ").length;
if (inkKinds !== ink.kinds.length)
  problems.push(`KINDS ink-tools: ${inkKinds} kinds shown, not its ${ink.kinds.length}`);
const inkMeta = /<p class="project-row__meta"[^>]*>(.*?)<\/p>/s.exec(list.slice(inkAt))?.[1] ?? "";
if (!/^\d{4}(–\d{4})?$/.test(inkMeta.trim()))
  problems.push(`META ink-tools: «${inkMeta}» is not a year`);
// The figures sit on the name's line, joined by « · », never in the meta (#83).
const inkRow = list.slice(inkAt, list.indexOf("</article>", inkAt));
const inkLine =
  /<div class="project-row__headline">(.*?)<\/h3>(.*?)<\/div>/s.exec(inkRow)?.[2] ?? "";
const inkFigures = shownFigures(ink.metrics).length;
const inkShown = inkLine ? inkLine.split("·").length : 0;
if (inkShown !== inkFigures)
  problems.push(`FIGURES ink-tools: ${inkShown} on the name's line, not its ${inkFigures} figures`);

const earlierNames = projects
  .filter((p) => p.status === "discontinued")
  .map((p) => `/projects/${p.slug}/`);
for (const path of ["/", "/projects/", ...subjectTabs]) {
  const html = page(path);
  for (const href of earlierNames)
    if (html.includes(`href="${href}"`)) problems.push(`CURRENT LIST ${path} links ${href}`);
}

const walk = (dir) =>
  readdirSync(dir, { withFileTypes: true }).flatMap((entry) =>
    entry.isDirectory()
      ? walk(join(dir, entry.name))
      : entry.name.endsWith(".html")
        ? [join(dir, entry.name)]
        : [],
  );
for (const file of walk(dist)) {
  if (readFileSync(file, "utf8").includes(`href="${site.archive}"`))
    problems.push(`ROOT LINK ${file}: links ${site.archive}`);
}

// A project with a site of its own has no page here, and every current list leads to that site;
// only a current project without one has a page, at /<slug>/, and the lists lead there (#57).
const lists = ["/", "/projects/", ...subjectTabs];
for (const project of projects) {
  const built = existsSync(join(dist, project.slug, "index.html"));
  if (built !== hasPage(project)) {
    problems.push(`PAGE ${pagePath(project)}: ${built ? "built" : "missing"} for ${project.slug}`);
  }
  if (project.status === "discontinued") continue;
  const { href } = projectTarget(project);
  for (const path of lists) {
    const html = page(path);
    if (html.includes(`href="/projects/${project.slug}/"`))
      problems.push(`OLD LINK ${path} links /projects/${project.slug}/`);
  }
  if (!list.includes(`href="${href}"`))
    problems.push(`TARGET /projects/: ${project.slug} does not lead to ${href}`);
}

// The home page shows the six current projects with the highest score, and the Projects list
// every current one, in score order (#43).
const home = [
  ...page("/").matchAll(
    /class="project-card"[^>]*href="([^"]+)"|href="([^"]+)"[^>]*class="project-card"/g,
  ),
].map((match) => match[1] ?? match[2]);
const expected = homeProjects(projects, site.url).map((project) => projectTarget(project).href);
if (home.join() !== expected.join())
  problems.push(`HOME ORDER ${home.join()} is not ${expected.join()}`);
const listed = [...list.matchAll(/class="project-row__icon-link"\s+href="([^"]+)"/g)].map(
  (match) => match[1],
);
const ranked = rankedProjects(projects, site.url).map((project) => projectTarget(project).href);
if (listed.join() !== ranked.join())
  problems.push(`LIST ORDER ${listed.join()} is not ${ranked.join()}`);

// A project with no public source link is never linked to its repository (#43).
const privateRepos = projects
  .filter((p) => p.repo && !p.links.source)
  .map((p) => `github.com/${p.repo}`);
for (const file of walk(dist)) {
  const html = readFileSync(file, "utf8");
  for (const repo of privateRepos)
    if (html.includes(repo)) problems.push(`PRIVATE ${file}: names ${repo}`);
}

// Every indexed page's meta description fits the length rule; a noindex page is never shown (#59).
const DESCRIPTION = /<meta name="description" content="([^"]*)"/;
const decoded = (text) =>
  text
    .replace(/&#(\d+);/g, (_, code) => String.fromCodePoint(Number(code)))
    .replace(/&#x([0-9a-f]+);/gi, (_, code) => String.fromCodePoint(parseInt(code, 16)))
    .replace(/&quot;/g, '"')
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&amp;/g, "&");
let described = 0;
for (const file of walk(dist)) {
  const html = readFileSync(file, "utf8");
  if (NOINDEX.test(html)) continue;
  const content = DESCRIPTION.exec(html)?.[1];
  if (content === undefined) {
    problems.push(`NO DESCRIPTION ${file}`);
    continue;
  }
  const { length } = decoded(content);
  described += 1;
  if (length < descriptionLength.min || length > descriptionLength.max)
    problems.push(
      `DESCRIPTION ${file}: ${length} characters, not ${descriptionLength.min} to ${descriptionLength.max}`,
    );
}

// The footer holds contact and the source only; Earlier work is reached from the Projects tabs (#68).
const earlierHref = 'href="/projects/earlier/"';
for (const file of walk(dist)) {
  const footer = /<footer\b[\s\S]*?<\/footer>/.exec(readFileSync(file, "utf8"))?.[0] ?? "";
  if (footer.includes(earlierHref)) problems.push(`FOOTER ${file}: links /projects/earlier/`);
}
for (const path of ["/projects/", ...subjectTabs]) {
  if (!page(path).includes(earlierHref)) problems.push(`NO EARLIER TAB ${path}`);
}

// A planned entry's archive folder is not published, so no page links it: its row leads to its
// public repository, or nowhere (#75). archive-check proves every other entry's folder answers.
for (const entry of earlier.filter((e) => e.planned)) {
  const folder = `href="${site.archive}${entry.slug}/"`;
  for (const file of walk(dist))
    if (readFileSync(file, "utf8").includes(folder))
      problems.push(`UNPUBLISHED ${file}: links ${site.archive}${entry.slug}/`);
}

// Every page the base layout builds carries the security and referrer policies before its
// viewport tag, ahead of every stylesheet and font, since GitHub Pages sends no header of its own
// (#75). A redirect page Astro writes has no layout and carries neither.
const policyTags = [
  `<meta http-equiv="Content-Security-Policy" content="${CONTENT_SECURITY_POLICY}">`,
  `<meta name="referrer" content="${REFERRER_POLICY}">`,
];
let policed = 0;
for (const file of walk(dist)) {
  const html = readFileSync(file, "utf8").replace(/&#39;/g, "'");
  if (html.includes('http-equiv="refresh"')) continue;
  const viewport = html.indexOf('<meta name="viewport"');
  const head = viewport < 0 ? "" : html.slice(0, viewport);
  for (const tag of policyTags) if (!head.includes(tag)) problems.push(`POLICY ${file}: no ${tag}`);
  policed += 1;
}
if (policed === 0) problems.push(`POLICY ${dist}: no page from the base layout`);

// A project page shares its product's own card when one exists, else the site's image (#63): both
// og:image and twitter:image, absolute, and the card's file is in the build.
// Astro names a built image after the first source file with its content, so only the folder is read.
const BUILT_CARD = new RegExp(`^${site.url.replace(/\/$/, "")}/_astro/[\\w.-]+\\.jpg$`);
const OG_IMAGE = /<meta property="og:image" content="([^"]*)"/;
const TWITTER_IMAGE = /<meta name="twitter:image" content="([^"]*)"/;
let shared = 0;
for (const project of projects.filter(hasPage)) {
  const html = page(pagePath(project));
  const og = OG_IMAGE.exec(html)?.[1];
  const card = existsSync(new URL(`../src/assets/cards/${project.slug}.jpg`, import.meta.url));
  if (!og) problems.push(`SHARE ${pagePath(project)}: no og:image`);
  else if (card ? !BUILT_CARD.test(og) : og !== new URL(SHARE_IMAGE.path, site.url).href)
    problems.push(`SHARE ${pagePath(project)}: og:image ${og}, card ${card ? "exists" : "absent"}`);
  else if (card && !existsSync(join(dist, new URL(og).pathname)))
    problems.push(`SHARE ${pagePath(project)}: ${og} is not in ${dist}`);
  if (og && TWITTER_IMAGE.exec(html)?.[1] !== og)
    problems.push(`SHARE ${pagePath(project)}: twitter:image differs from og:image`);
  shared += 1;
}

// The new-tab note stays out of heading text: a link names the page's one copy of it with
// aria-describedby, and that copy is on the page (#104).
const { nav } = read("copy");
const HEADING = /<h([1-6])[^>]*>(.*?)<\/h\1>/gs;
let newTabLinks = 0;
for (const file of walk(dist)) {
  const html = readFileSync(file, "utf8");
  for (const [, , text] of html.matchAll(HEADING))
    if (text.includes(nav.newTab) || text.includes(nav.newTabSite))
      problems.push(`NEW TAB ${file}: a heading holds the new-tab note`);
  for (const [, id] of html.matchAll(/aria-describedby="([^"]+)"/g)) {
    newTabLinks += 1;
    if (!html.includes(`id="${id}"`)) problems.push(`NEW TAB ${file}: no element ${id}`);
  }
}
if (newTabLinks === 0) problems.push("NEW TAB: no link names the new-tab note");

// The Person node states the stack, the school and the canonical home URL from db/person.json (#107).
const person = read("person");
const graph = JSON.parse(
  /<script type="application\/ld\+json">(.*?)<\/script>/s.exec(page("/"))?.[1] ?? "{}",
);
const personLd = graph["@graph"]?.find((node) => node["@type"] === "Person");
const stackItems = person.stack.flatMap((group) => group.items);
if (personLd?.url !== `${site.url}/`) problems.push(`PERSON /: url ${personLd?.url}`);
if (personLd?.knowsAbout?.join() !== stackItems.join())
  problems.push("PERSON /: knowsAbout differs from the stack in db/person.json");
if (personLd?.alumniOf?.name !== person.alumniOf || !person.bio.join(" ").includes(person.alumniOf))
  problems.push(`PERSON /: alumniOf ${personLd?.alumniOf?.name} is not the school the bio names`);

for (const line of problems) say(line);
// One primary action per view (#88): the 404 page's is Home, so Contact's Email is quiet there,
// and stays the one primary action of the home page's Contact section.
const primariesIn = (html) => html.match(/class="button button--primary"/g)?.length ?? 0;
const notFound = readFileSync(join(dist, "404.html"), "utf8");
if (primariesIn(notFound) !== 1)
  problems.push(`PRIMARY /404.html: ${primariesIn(notFound)} primary buttons, not 1`);
if (primariesIn(page("/")) < 1) problems.push("PRIMARY /: no primary button");

if (problems.length) process.exit(1);
say(
  `earlier build check OK (${unlisted.length} unlisted pages, ${described} descriptions, ${policed} pages with policies, ${shared} project share images)`,
);
