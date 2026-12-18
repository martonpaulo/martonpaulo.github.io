import { pagePath, type TargetProject } from "./targets";

/** A privacy policy's path: under its project's page (#113). */
export function privacyPath(project: Pick<TargetProject, "slug" | "links">): string {
  return `${pagePath(project)}privacy/`;
}

/** Where the history of every privacy policy is public: db/privacy.json's commits. */
export function privacyHistory(repository: string): string {
  return `${repository}/commits/main/db/privacy.json`;
}

/** Where the history of the site's own policy is public: db/copy.json's commits, which hold its words (#131). */
export function sitePrivacyHistory(repository: string): string {
  return `${repository}/commits/main/db/copy.json`;
}
