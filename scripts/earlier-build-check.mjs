// Checks the built site for what the source alone cannot show (#42). Run after `pnpm build`.
//
//   node scripts/earlier-build-check.mjs [dist]
//
// The Earlier work page and every retired project's old address ask for noindex and are not in the
// sitemap; no page links the archive's root, which serves nothing; no current list names a retired
// project. Every current project has one page, at the address GitHub leaves free (#57, #124), with
// its small version in it, and the Projects table links each one once, the most closed issues first.
// Every old address leads to the page that took its place. The home page shows the counted numbers.
// No page links the repository of a project that has no public source link. Every indexed page's meta
// description keeps the length search engines show whole (#59). No footer links Earlier work (#68).
// Every page carries the security and referrer policies (#75). A project page shares its own card (#63).
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

import { descriptionLength } from "../src/lib/descriptions.ts";
import { countText, roundedCount } from "../src/lib/figures.ts";
import { SHARE_IMAGE } from "../src/lib/pages.ts";
import { CONTENT_SECURITY_POLICY, REFERRER_POLICY } from "../src/lib/policies.ts";
import { currentOnly } from "../src/lib/status.ts";
import { oldestSubjects, retiredSubjects } from "../src/lib/subjects.ts";
import { hasPage, pagePath, shortAddresses } from "../src/lib/targets.ts";

const say = (line) => process.stdout.write(`${line}\n`);

const dist = process.argv[2] ?? "dist";
const read = (name) =>
  JSON.parse(readFileSync(new URL(`../db/${name}.json`, import.meta.url), "utf8"));
const [earlier, projects, site] = [read("earlier"), read("projects"), read("site")];
const current = currentOnly(projects);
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
// One sitemap at the standard address, and none beside it (#119).
const sitemaps = readdirSync(dist).filter((name) => /^sitemap.*\.xml$/.test(name));
if (sitemaps.join() !== "sitemap.xml") problems.push(`SITEMAP ${dist}: ${sitemaps.join()}`);
const sitemap = sitemaps.map((name) => readFileSync(join(dist, name), "utf8")).join("\n");
const inSitemap = (path) => sitemap.includes(`<loc>${new URL(path, site.url)}</loc>`);
for (const path of unlisted) {
  if (!NOINDEX.test(page(path))) problems.push(`INDEXED ${path}: no noindex meta`);
  if (inSitemap(path)) problems.push(`IN SITEMAP ${path}`);
}

// Every page a visitor looks for is listed in the sitemap.
for (const path of ["/", "/projects/", "/ai/", "/about/", ...current.map(pagePath)]) {
  if (!inSitemap(path)) problems.push(`NOT IN SITEMAP ${path}`);
  if (NOINDEX.test(page(path))) problems.push(`NOT INDEXED ${path}`);
}

// Every old address is an unlisted redirect page: a subject's tab (#70) leads to the whole list, and
// the other address of a project with no site of its own to its page (#124), and a short address to the
// product's own site (#119).
const oldAddresses = [
  ...retiredSubjects.map((subject) => [`/projects/${subject}/`, "/projects/"]),
  ...oldestSubjects.map((subject) => [`/projects/subject/${subject}/`, "/projects/"]),
  ...current.map((project) => [`/work/${project.slug}/`, pagePath(project)]),
  ...current
    .map((project) => [`/projects/${project.slug}/`, pagePath(project)])
    .filter(([from, to]) => from !== to),
  ...current.flatMap(shortAddresses),
];
for (const [path, target] of oldAddresses) {
  const html = page(path);
  if (!html.includes(`http-equiv="refresh" content="0;url=${target}"`))
    problems.push(`REDIRECT ${path}: does not lead to ${target}`);
  if (!NOINDEX.test(html)) problems.push(`INDEXED ${path}: no noindex meta`);
  if (inSitemap(path)) problems.push(`IN SITEMAP ${path}`);
}

const earlierNames = projects
  .filter((p) => p.status === "discontinued")
  .map((p) => `/projects/${p.slug}/`);
for (const path of ["/", "/projects/", "/ai/"]) {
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

// Every current project has a page that holds its small version (#124).
for (const project of current) {
  const path = pagePath(project);
  if (!page(path).includes(`data-demo="${project.slug}"`))
    problems.push(`DEMO ${path}: no small version of ${project.slug}`);
}

// The Projects table links every current project once, the most closed issues first (#124).
const table = /<tbody>(.*?)<\/tbody>/s.exec(page("/projects/"))?.[1] ?? "";
const listed = [...table.matchAll(/class="project-table__name" href="([^"]+)"/g)].map(
  ([, to]) => to,
);
const closed = (project) => project.metrics.closedIssues;
const expected = [...current].sort((a, b) => closed(b) - closed(a)).map(pagePath);
if (listed.join() !== expected.join())
  problems.push(`LIST ORDER ${listed.join()} is not ${expected.join()}`);

// The home page's numbers are the counted ones of db/figures.json (#124).
const figures = read("figures");
for (const count of [roundedCount(figures.projects), countText(figures.closedIssues)])
  if (!page("/").includes(`>${count}<`)) problems.push(`FIGURE /: ${count} is missing`);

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

// The footer holds contact and the source only; Earlier work is reached from the Projects page (#68).
const earlierHref = 'href="/projects/earlier/"';
for (const file of walk(dist)) {
  const footer = /<footer\b[\s\S]*?<\/footer>/.exec(readFileSync(file, "utf8"))?.[0] ?? "";
  if (footer.includes(earlierHref)) problems.push(`FOOTER ${file}: links /projects/earlier/`);
}
if (!page("/projects/").includes(earlierHref)) problems.push("NO EARLIER LINK /projects/");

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
    if (text.includes(nav.newTab))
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
const schools = person.education.map(({ school }) => school);
if (personLd?.alumniOf?.map(({ name }) => name).join() !== schools.join())
  problems.push("PERSON /: alumniOf differs from the education in db/person.json");
if (personLd?.jobTitle !== person.role) problems.push(`PERSON /: jobTitle ${personLd?.jobTitle}`);

// Every content picture opens at full size (#131): an `<img>` with alt text sits in a link to its file.
// An empty alt marks a decoration, which needs none.
const FULL_SIZE = /<a [^>]*href="[^"#]+\.(?:png|jpe?g|webp|avif|gif|svg)"[^>]*>\s*$/i;
for (const file of walk(dist).filter((name) => name.endsWith(".html"))) {
  const html = readFileSync(file, "utf8");
  for (const image of html.matchAll(/<img\b[^>]*>/g)) {
    if (/\balt=""/.test(image[0]) || !/\balt=/.test(image[0])) continue;
    if (!FULL_SIZE.test(html.slice(0, image.index)))
      problems.push(`FULL SIZE ${file}: ${image[0].slice(0, 80)} has no link to its full size`);
  }
}

// Every view has a primary action (#88), and the 404 page has only one: the way home.
const primariesIn = (html) => html.match(/class="button button--primary"/g)?.length ?? 0;
const notFound = readFileSync(join(dist, "404.html"), "utf8");
if (primariesIn(notFound) !== 1)
  problems.push(`PRIMARY /404.html: ${primariesIn(notFound)} primary buttons, not 1`);
if (primariesIn(page("/")) < 1) problems.push("PRIMARY /: no primary button");

for (const line of problems) say(line);
if (problems.length) process.exit(1);
say(
  `build check OK (${current.length} project pages, ${unlisted.length} unlisted pages, ${described} descriptions, ${policed} pages with policies, ${shared} project share images)`,
);
