// The subject tabs the Projects page had until the redesign (#124). No runtime imports, so
// astro.config.ts and `node --test` load this file directly.

/** Each subject that had a tab at /projects/<subject>/ (#70); the address now leads to the list. */
export const retiredSubjects = ["productivity", "design", "learning"] as const;

/** Every subject that had a tab at /projects/subject/<subject>/ before that (#43, #69). */
export const oldestSubjects = [...retiredSubjects, "supernote", "ai"] as const;

/**
 * Paths under /projects/ that no project may take: the Earlier work page, the folders of the old
 * addresses and the retired tabs (tests/earlier.test.mjs, #70).
 */
export const reservedProjectPaths = ["earlier", "kind", "subject", ...retiredSubjects] as const;
