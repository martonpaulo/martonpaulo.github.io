import { pagePath } from "./targets";

/** A privacy policy's path: beside its project's page, at /<slug>/privacy/ (#113). */
export function privacyPath(project: { slug: string }): string {
  return `${pagePath(project)}privacy/`;
}

/** "2026-12-04" as "4 December 2026". UTC, so the day never shifts with the build machine's zone. */
export function fullDate(isoDate: string, locale: string): string {
  const [year, month, day] = isoDate.split("-").map(Number);
  return new Intl.DateTimeFormat(locale, {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(Date.UTC(year!, month! - 1, day!)));
}

/** Where the history of every privacy policy is public: db/privacy.json's commits. */
export function privacyHistory(repository: string): string {
  return `${repository}/commits/main/db/privacy.json`;
}
