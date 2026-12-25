import type { CollectionEntry } from "astro:content";

type Site = CollectionEntry<"site">["data"];

const TITLE_SEPARATOR = " | ";

/** "Page | Site name", or the site's own title on the home page. */
export function pageTitle(site: Site, title?: string): string {
  return title ? `${title}${TITLE_SEPARATOR}${site.name}` : site.title;
}

/** A page's Open Graph image: its path on the site and its MIME type, always 1200x630. */
export interface ShareImage {
  path: string;
  type: "image/png" | "image/jpeg";
}

/** The site's share image (src/pages/social-card.jpg.ts): every page links to it but a project page
 * whose product has its own card (#63). */
export const SHARE_IMAGE: ShareImage = { path: "/social-card.jpg", type: "image/jpeg" };
