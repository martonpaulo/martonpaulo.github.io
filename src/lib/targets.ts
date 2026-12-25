// Where each project leads (#57, #124). No runtime imports, so astro.config.ts and `node --test`
// load this file directly, and the pages, the redirects and the tests share one rule.

export interface TargetProject {
  slug: string;
  status: string;
  links: { live?: string | undefined; source?: string | undefined };
}

export interface TargetEntry {
  slug: string;
  project?: string;
  planned?: boolean;
}

/** Whether the site builds a page for the project: every project not discontinued (#124). */
export function hasPage(project: Pick<TargetProject, "status">): boolean {
  return project.status !== "discontinued";
}

/**
 * Whether the project's page sits at the site's root, /<slug>/. GitHub answers that address itself
 * for a repository with a site of its own and sends the visitor there, so only a project with no
 * live site can take it; the page of every other one is at /projects/<slug>/ (#124).
 */
export function atRoot(project: Pick<TargetProject, "links">): boolean {
  return !project.links.live;
}

/** A current project's page: the one owner of its address. */
export function pagePath(project: Pick<TargetProject, "slug" | "links">): string {
  return atRoot(project) ? `/${project.slug}/` : `/projects/${project.slug}/`;
}

/**
 * Where an old address of a project leads now (#57): a current project's page; a retired one's
 * frozen build in the archive, or its public repository while its folder is planned, or the Earlier
 * work page when it has neither, since a retired project's old host is gone (#75).
 */
export function oldPageTarget(
  project: TargetProject,
  earlier: TargetEntry[],
  archive: string,
  earlierPath: string,
): string {
  if (hasPage(project)) return pagePath(project);
  const entry = earlier.find((item) => item.project === project.slug);
  if (entry && !entry.planned) return `${archive}${entry.slug}/`;
  return project.links.source ?? earlierPath;
}

/**
 * The short address of a project whose product identifier, its slug without the hyphens, is not the
 * name of its repository, and its privacy page's, each with the page of its own site it leads to
 * (#119). GitHub answers /<repository>/ itself for every other project with a site.
 */
export function shortAddresses(project: TargetProject): [string, string][] {
  const { live } = project.links;
  const id = project.slug.replaceAll("-", "");
  if (!live || !hasPage(project) || id === project.slug) return [];
  return [
    [`/${id}/`, live],
    [`/${id}/privacy/`, new URL("/privacy/", live).href],
  ];
}
