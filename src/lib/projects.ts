import type { CollectionEntry } from "astro:content";

import { type Copy, fill, labelOf, listOf } from "./copy";
import { firstThatFits } from "./descriptions";
import { countText, DOWNLOADS_SHOWN_FROM, STARS_SHOWN_FROM } from "./figures";

export type Project = CollectionEntry<"projects">["data"];
/** A project with a page: everything the pages draw is there. */
export type CurrentProject = Project & { page: NonNullable<Project["page"]> };

export const projectsPath = "/projects/";
/** Retired, old and study projects (#42); noindex and out of the sitemap, like the pages it lists. */
export const earlierPath = "/projects/earlier/";
export const aiPath = "/ai/";
export const aboutPath = "/about/";

export { hasPage, pagePath } from "./targets";

/** The project's own two colors as custom properties, for a `style` attribute. */
export function projectColors(project: CurrentProject): string {
  const { deep, pale } = project.page.colors;
  return `--deep: ${deep}; --pale: ${pale}`;
}

/** What a project is, in words: "AI agent system", or every platform it runs on (#43). */
export function whatItIs(project: CurrentProject, labels: Copy["kinds"]): string {
  return project.page.what ?? labelOf(project.kinds.map((kind) => labels[kind].one));
}

export interface ProjectLink {
  label: string;
  url: string;
}

/**
 * The outbound links of a project, labelled for what the visitor will find
 * there. A project's live link is always its own page, never a file, so an app
 * opens like everything else instead of promising a download.
 */
export function projectLinks(project: Project, copy: Copy["project"]): ProjectLink[] {
  const { live, source, package: pkg } = project.links;
  return [
    live && { label: fill(copy.open, { name: project.name }), url: live },
    source && { label: copy.source, url: source },
    pkg && { label: copy.package, url: pkg },
  ].filter((link): link is ProjectLink => Boolean(link));
}

/** How a visitor gets the full version: open it, add it to an app, or ask to see it. */
export function fullVersion(project: Project, copy: Copy["projects"]["full"]): string {
  if (project.links.live) return copy.open;
  return project.links.package ? copy.package : copy.ask;
}

/** The label/value rows of a project page. A figure under its threshold is left out (#71). */
export function projectFacts(
  project: CurrentProject,
  copy: Copy["project"],
  labels: Copy["kinds"],
): { label: string; value: string }[] {
  const { stars = 0, downloads = 0, closedIssues = 0 } = project.metrics ?? {};
  return [
    { label: copy.what, value: whatItIs(project, labels) },
    { label: copy.builtWith, value: labelOf(project.stack) },
    { label: copy.year, value: String(project.year) },
    downloads >= DOWNLOADS_SHOWN_FROM && { label: copy.downloads, value: countText(downloads) },
    stars >= STARS_SHOWN_FROM && { label: copy.stars, value: countText(stars) },
    closedIssues > 0 && { label: copy.issues, value: countText(closedIssues) },
  ].filter((row) => row !== false);
}

/** The neighbours of a project inside an ordered list, which closes on itself. */
export function siblingsOf<T>(items: T[], index: number): { newer: T; older: T } {
  return { newer: items.at(index - 1)!, older: items[(index + 1) % items.length]! };
}

/**
 * The search description of a project page: its tagline, who built it with what,
 * and a pointer to the source when there is one. Private projects have no source
 * link, so they never promise one. Past the length limit it drops the source
 * sentence, then the stack (#59).
 */
export function projectDescription(
  project: Pick<Project, "tagline" | "stack" | "links">,
  copy: Pick<Copy["project"], "description" | "descriptionShort" | "descriptionSource">,
  author: string,
): string {
  const full = fill(copy.description, {
    tagline: project.tagline,
    author,
    stack: listOf(project.stack),
  });
  const short = fill(copy.descriptionShort, { tagline: project.tagline, author });
  return project.links.source
    ? firstThatFits([`${full} ${copy.descriptionSource}`, full, short])
    : firstThatFits([full, short]);
}
