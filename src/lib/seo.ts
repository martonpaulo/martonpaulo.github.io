import type { CollectionEntry } from "astro:content";

import type { Project } from "./projects";
import { currentRole } from "./person";
import { pagePath } from "./targets";

type Site = CollectionEntry<"site">["data"];
type Person = CollectionEntry<"person">["data"];
type Link = CollectionEntry<"links">["data"];

export type JsonLdNode = Record<string, unknown>;

export function personNode(site: Site, person: Person, links: Link[]): JsonLdNode {
  const social = links.filter((link) => !link.url.startsWith("mailto:") && link.id !== "cv");
  const email = links.find((link) => link.url.startsWith("mailto:"))?.url;
  // Only the current employer: schema.org has no dated past role on a Person without inventing a
  // structure the data does not hold (#102).
  const employer = currentRole(person)?.employer;
  return {
    "@type": "Person",
    "@id": `${site.url}/#person`,
    name: person.name,
    givenName: person.givenName,
    jobTitle: person.role,
    // The home page's own URL, with the trailing slash the canonical writes, as the WebSite node does.
    url: `${site.url}/`,
    email,
    sameAs: social.map((link) => link.url),
    address: {
      "@type": "PostalAddress",
      addressLocality: person.city,
      addressCountry: person.country,
    },
    knowsLanguage: person.languages.map((language) => language.name),
    knowsAbout: person.stack.flatMap((group) => group.items),
    alumniOf: person.education.map(({ school }) => ({
      "@type": "EducationalOrganization",
      name: school,
    })),
    ...(employer && { worksFor: { "@type": "Organization", name: employer } }),
  };
}

export function websiteNode(site: Site): JsonLdNode {
  return {
    "@type": "WebSite",
    "@id": `${site.url}/#website`,
    // Google names a site from this node and wants the home page's own URL, which the canonical
    // writes with a trailing slash: https://developers.google.com/search/docs/appearance/site-names
    url: `${site.url}/`,
    // The entity's name, not the home page's title: the title carries a role
    // after the separator, which is not part of the site's name.
    name: site.name,
    description: site.description,
    inLanguage: site.locale,
    author: { "@id": `${site.url}/#person` },
  };
}

/** The about page is the person's profile: Google lists "About me" pages as ProfilePage. */
export function profilePageNode(site: Site, url: string): JsonLdNode {
  return {
    "@type": "ProfilePage",
    "@id": `${url}#page`,
    url,
    mainEntity: { "@id": `${site.url}/#person` },
    isPartOf: { "@id": `${site.url}/#website` },
  };
}

export function softwareNode(site: Site, project: Project): JsonLdNode {
  return {
    "@type": "SoftwareSourceCode",
    "@id": `${site.url}${pagePath(project)}#software`,
    name: project.name,
    description: project.description,
    url: `${site.url}${pagePath(project)}`,
    codeRepository: project.links.source,
    programmingLanguage: project.stack,
    dateCreated: String(project.year),
    author: { "@id": `${site.url}/#person` },
  };
}

export function jsonLdGraph(nodes: JsonLdNode[]): string {
  return JSON.stringify({ "@context": "https://schema.org", "@graph": nodes });
}
