import type { Copy } from "./copy";
import { aboutPath, aiPath, projectsPath } from "./projects";

export interface NavigationItem {
  href: string;
  label: string;
  current: boolean;
}

export const isHomePath = (path: string) => path === "/";

/**
 * The four destinations of the menu, with the current one marked. A project's page belongs to
 * Projects at either of its addresses (src/lib/targets.ts).
 */
export function navigationItems(
  nav: Copy["nav"],
  path: string,
  projectPages: readonly string[],
): NavigationItem[] {
  const inProjects = [projectsPath, ...projectPages].some((page) => path.startsWith(page));
  return [
    { href: projectsPath, label: nav.projects, current: inProjects },
    { href: aiPath, label: nav.ai, current: path === aiPath },
    { href: aboutPath, label: nav.about, current: path === aboutPath },
    { href: "#contact", label: nav.contact, current: false },
  ];
}
