import { readdir, rename, rm } from "node:fs/promises";

import sitemap from "@astrojs/sitemap";
import type { AstroIntegration } from "astro";
import { defineConfig, fontProviders } from "astro/config";

import earlier from "./db/earlier.json" with { type: "json" };
import projects from "./db/projects.json" with { type: "json" };
import site from "./db/site.json" with { type: "json" };
import { projectKinds, retiredKinds } from "./src/lib/kinds";
import { oldestSubjects, retiredSubjects } from "./src/lib/subjects";
import { hasPage, oldPageTarget, pagePath, shortAddresses } from "./src/lib/targets";

// Every live project gets a short redirect (/p/<slug>) that survives the
// project moving hosts: the target lives in db/projects.json, not in a list here.
const projectRedirects = Object.fromEntries(
  projects
    .filter((project) => "live" in project.links)
    .map((project) => [`/p/${project.slug}`, project.links.live as string]),
);

// The tabs were platforms until the owner grouped them by subject (#43); a platform's old tab
// leads to the whole list, where every project names its platforms.
const kindRedirects = Object.fromEntries(
  [...projectKinds, ...retiredKinds].flatMap((kind) => [
    [`/projects/kind/${kind}/`, "/projects/"],
    [`/work/kind/${kind}/`, "/projects/"],
  ]),
);

// The list had a tab for each subject until #124, at /projects/<subject>/ and, before #70, at
// /projects/subject/<subject>/. One table holds every project now, so each old address leads to it.
const subjectRedirects = Object.fromEntries([
  ...retiredSubjects.map((subject) => [`/projects/${subject}/`, "/projects/"]),
  ...oldestSubjects.map((subject) => [`/projects/subject/${subject}/`, "/projects/"]),
]);

// A current project's page is at /<slug>/ or, when it has a site of its own, at /projects/<slug>/
// (src/lib/targets.ts, #124). Each of its other addresses leads to that page, and a retired project's
// lead to its frozen build. Two projects and AtlasTint took shorter slugs in September 2026; their
// oldest URLs lead there too.
const EARLIER_PATH = "/projects/earlier/";
const RENAMED: Record<string, string> = {
  "country-badge-generator": "country-badge",
  "todo-print-editor": "todo-print",
  "atlas-tint": "atlastint",
  // The page took the product identifier (martonpaulo/workbench#2721, owner, 2026-12-09).
  "dele-diario": "delediario",
};
const targetOf = (slug: string) => {
  const project = projects.find((candidate) => candidate.slug === (RENAMED[slug] ?? slug));
  if (!project) throw new Error(`astro.config.ts: no project ${slug}`);
  return oldPageTarget(project, earlier, site.archive, EARLIER_PATH);
};
// The page itself is no redirect.
const pagePaths = new Set(projects.filter(hasPage).map(pagePath));
const oldPageRedirects = Object.fromEntries(
  [...projects.map((project) => project.slug), ...Object.keys(RENAMED)]
    .flatMap((slug) => [
      [`/projects/${slug}/`, targetOf(slug)],
      [`/work/${slug}/`, targetOf(slug)],
    ])
    .filter(([from]) => !pagePaths.has(from!)),
);

// Earlier work is not indexed (#42): its page stays out of the sitemap, and so out of
// martonpaulo/domain's map, which lists martonpaulo.com from it.
const unlisted = new Set([EARLIER_PATH]);

// The address standard has one /sitemap.xml (#119); @astrojs/sitemap writes an index and numbered files.
// shortcut: one file holds every page, split sitemap-*.xml again past the format's 50,000 URLs.
const oneSitemap: AstroIntegration = {
  name: "one-sitemap",
  hooks: {
    "astro:build:done": async ({ dir }) => {
      const files = (await readdir(dir)).filter((name) => /^sitemap-\d+\.xml$/.test(name));
      if (files.length !== 1) throw new Error(`one sitemap expected, not ${files.length}`);
      await rename(new URL(files[0]!, dir), new URL("sitemap.xml", dir));
      await rm(new URL("sitemap-index.xml", dir));
    },
  },
};

export default defineConfig({
  site: site.url,
  trailingSlash: "always",
  // The section was called "work" for its first days; keep those links alive.
  redirects: {
    "/work/": "/projects/",
    ...oldPageRedirects,
    "/p/country-badge-generator/": "/p/country-badge/",
    "/p/todo-print-editor/": "/p/todo-print/",
    "/p/atlas-tint/": "/p/atlastint/",
    "/dele-diario/": "/delediario/",
    ...projectRedirects,
    ...Object.fromEntries(projects.flatMap(shortAddresses)),
    ...kindRedirects,
    ...subjectRedirects,
  },
  // /p/ is redirects; /design/ is files for other sites, not pages.
  integrations: [
    sitemap({
      filter: (page) => {
        const path = new URL(page).pathname;
        return !path.startsWith("/p/") && !path.startsWith("/design/") && !unlisted.has(path);
      },
    }),
    oneSitemap,
  ],
  fonts: [
    {
      provider: fontProviders.fontsource(),
      name: "Funnel Display",
      cssVariable: "--font-display",
      weights: ["300 800"],
      styles: ["normal"],
      subsets: ["latin"],
      fallbacks: ["system-ui", "sans-serif"],
    },
    {
      provider: fontProviders.fontsource(),
      name: "Funnel Sans",
      cssVariable: "--font-body",
      weights: ["300 800"],
      styles: ["normal"],
      subsets: ["latin"],
      fallbacks: ["system-ui", "sans-serif"],
    },
  ],
  // Page CSS is a few kilobytes; inlining it removes the one render-blocking request.
  build: { inlineStylesheets: "always" },
  // A script or a small file inside the page would break the Content-Security-Policy (src/lib/policies.ts).
  vite: { build: { assetsInlineLimit: 0 } },
  devToolbar: { enabled: false },
});
