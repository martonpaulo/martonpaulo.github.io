import type { CollectionEntry } from "astro:content";

export type Link = CollectionEntry<"links">["data"];

export const isEmailLink = (link: Pick<Link, "url">) => link.url.startsWith("mailto:");
export const isExternalLink = (link: Pick<Link, "url">) => !isEmailLink(link);

/** The bug form every public repository shares (workbench#2406), in `.github/ISSUE_TEMPLATE/`. */
export const BUG_FORM = "bug_report.yml";

/**
 * GitHub's new-issue page with the bug form open and its title filled (#80). A static site with no
 * script knows no version and no browser, so it fills the title alone, as the shared standard says
 * for a site footer; the reporter fills the rest and reviews it before sending.
 */
export const reportBugUrl = (repository: string, title: string) =>
  `${repository}/issues/new?template=${encodeURIComponent(BUG_FORM)}&title=${encodeURIComponent(title)}`;

/** Every link that leaves the site opens in a new tab and drops the referrer. */
export const externalLinkAttributes = { target: "_blank", rel: "noopener noreferrer" } as const;

/**
 * The id of the page's one copy of the new-tab note, which a link names with aria-describedby, so
 * the note stays out of the heading text crawlers and summaries read (#104). `Base.astro` renders it.
 */
export const NEW_TAB_NOTE_ID = "new-tab-note";
