import type { CollectionEntry } from "astro:content";

import type { Copy } from "./copy";
import { projectIcon } from "./images";
import type { Project, RowItem } from "./projects";
import { periodLabel } from "./status";

export type EarlierEntry = CollectionEntry<"earlier">["data"];

/**
 * An Earlier work entry as a row (#42). A built one links to its frozen build at
 * <archive><slug>/; a planned one, not there yet, to its public repository, or to nothing when it
 * has none: a retired project has no page of its own (#57) and its old host is removed from DNS
 * (#75). A Project
 * reference takes its name, tagline, kinds and icon from db/projects.json.
 */
export function earlierRow(
  entry: EarlierEntry,
  projects: readonly Project[],
  archive: string,
  labels: Copy["kinds"],
): RowItem {
  const project = entry.project ? projects.find((p) => p.slug === entry.project) : undefined;
  if (entry.project && !project) {
    throw new Error(
      `db/earlier.json: ${entry.slug} names project ${entry.project}, which does not exist`,
    );
  }
  const name = project?.name ?? entry.name;
  const tagline = project?.tagline ?? entry.tagline;
  const kinds = project?.kinds ?? entry.kinds;
  if (!name || !tagline || !kinds) throw new Error(`db/earlier.json: ${entry.slug} is incomplete`);
  const planned = entry.planned === true;
  const href = planned ? (project?.links.source ?? null) : `${archive}${entry.slug}/`;
  return {
    key: entry.slug,
    name,
    href,
    external: href === null ? false : "archive",
    tagline,
    icon: projectIcon(project?.slug ?? entry.slug),
    ...(project ? {} : { letter: name.charAt(0).toUpperCase() }),
    kinds: kinds.map((kind) => labels[kind].one),
    figures: [],
    when: periodLabel(entry.period),
    retired: true,
  };
}
