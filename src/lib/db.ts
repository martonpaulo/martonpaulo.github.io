import { getCollection, getEntry } from "astro:content";

import type { CurrentProject, Project } from "./projects";
import { currentOnly } from "./status";

const missing = (name: string) => new Error(`db/${name}.json is missing or empty`);

export async function getSite() {
  const entry = await getEntry("site", "site");
  if (!entry) throw missing("site");
  return entry.data;
}

export async function getPerson() {
  const entry = await getEntry("person", "person");
  if (!entry) throw missing("person");
  return entry.data;
}

export async function getCopy() {
  const entry = await getEntry("copy", "copy");
  if (!entry) throw missing("copy");
  return entry.data;
}

export async function getLinks() {
  const entries = await getCollection("links");
  return entries.map((entry) => entry.data).sort((a, b) => a.order - b.order);
}

/** In the order written in db/projects.json. */
export async function getProjects(): Promise<Project[]> {
  const entries = await getCollection("projects");
  return entries.map((entry) => entry.data).sort((a, b) => a.order - b.order);
}

/** Every project with a page, in the order written in db/projects.json. */
export async function getCurrentProjects(): Promise<CurrentProject[]> {
  return currentOnly(await getProjects()).map((project) => {
    if (!project.page) throw new Error(`db/projects.json: ${project.slug} has no page`);
    return { ...project, page: project.page };
  });
}

/** One current project by its slug. */
export async function getProject(slug: string): Promise<CurrentProject> {
  const project = (await getCurrentProjects()).find((candidate) => candidate.slug === slug);
  if (!project) throw new Error(`a page names ${slug}, which is no current project`);
  return project;
}

/** Some current projects by slug, in the order asked for. */
export async function getProjectsBySlug(slugs: readonly string[]): Promise<CurrentProject[]> {
  return Promise.all(slugs.map(getProject));
}

/** The numbers of the whole GitHub account, as scripts/metrics.mjs counted them. */
export async function getFigures() {
  const entry = await getEntry("figures", "figures");
  if (!entry) throw missing("figures");
  return entry.data;
}

/** The Earlier work list, in the order written in db/earlier.json (newest first). */
export async function getEarlier() {
  const entries = await getCollection("earlier");
  return entries.map((entry) => entry.data).sort((a, b) => a.order - b.order);
}

/** The privacy policies of the projects with no site of their own (#113, #119), in the order written in db/privacy.json. */
export async function getPrivacy() {
  const entries = await getCollection("privacy");
  return entries.map((entry) => entry.data).sort((a, b) => a.order - b.order);
}

/** The privacy policy of one project, or undefined when it has none. */
export async function getPrivacyOf(slug: string) {
  return (await getPrivacy()).find((policy) => policy.project === slug);
}
