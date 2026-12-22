// Every number the site shows, formatted in one place (#71, #124). No runtime imports, so
// `node --test` loads this file directly.

// Owner of both thresholds below: Workbench's `bench-project-standards`,
// `references/landing-pages.md`, section "Counts written at deploy time". Change them there first.
/** A project shows its star count from this many recorded stars (owner decision, #71). */
export const STARS_SHOWN_FROM = 10;
/** A project shows its download count from this many recorded downloads (owner decision, #71). */
export const DOWNLOADS_SHOWN_FROM = 100;

/** The step a rounded count goes down to: 29 projects are "20+", 31 are "30+" (owner, #124). */
const ROUND_STEP = 10;

/** A count in American grouping: 1,234. */
export function countText(count: number): string {
  return count.toLocaleString("en-US");
}

/** A count rounded down to the ten below, with a plus: 29 is "20+". Under ten it is written as it is. */
export function roundedCount(count: number): string {
  if (count < ROUND_STEP) return countText(count);
  return `${countText(Math.floor(count / ROUND_STEP) * ROUND_STEP)}+`;
}

/** The downloads recorded for every project, added up; a project with none recorded adds nothing (#125). */
export function downloadsOf(
  projects: readonly { metrics?: { downloads?: number | undefined } | undefined }[],
): number {
  return projects.reduce((sum, { metrics }) => sum + (metrics?.downloads ?? 0), 0);
}
