import type { CollectionEntry } from "astro:content";

import type { Copy } from "./copy";
import { projectIcon } from "./images";
import type { Project } from "./projects";
import { periodLabel } from "./status";

export type EarlierEntry = CollectionEntry<"earlier">["data"];

/** One line of the Earlier work list: what EarlierRow draws. */
export interface EarlierItem {
  key: string;
  name: string;
  /** Null for an entry with no published page and no public repository (#75). */
  href: string | null;
  tagline: string;
  icon: ImageMetadata;
  /**
   * The initial an entry shows in place of an icon when it is no product of db/projects.json, so
   * has no real app icon: one plain tile for all of them, so the real icons stand out (#98).
   */
  letter?: string;
  /** Each kind: the platform it runs on (#43). */
  kinds: string[];
  /** The years of real work. */
  when: string;
}

/**
 * An Earlier work entry as a row (#42). A built one links to its frozen build at
 * <archive><slug>/; a planned one, not there yet, to its public repository, or to nothing when it
 * has none: a retired project has no page of its own (#57) and its old host is removed from DNS
 * (#75). A
 * Project reference takes its name, tagline, kinds and icon from db/projects.json.
 */
export function earlierRow(
  entry: EarlierEntry,
  projects: readonly Project[],
  archive: string,
  labels: Copy["kinds"],
): EarlierItem {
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
    tagline,
    icon: projectIcon(project?.slug ?? entry.slug),
    ...(project ? {} : { letter: name.charAt(0).toUpperCase() }),
    kinds: kinds.map((kind) => labels[kind].one),
    when: periodLabel(entry.period),
  };
}
