# Content rules

Where the site's words and data live, and how they are checked. Moved from `docs/patterns.md`
([#77](https://github.com/martonpaulo/martonpaulo.github.io/issues/77)).

## Contents

- [CNT-1: The db folder is the only content](#cnt-1-the-db-folder-is-the-only-content)
- [CNT-2: The schema is the validation](#cnt-2-the-schema-is-the-validation)
- [CNT-3: Order is authored, not sorted](#cnt-3-order-is-authored-not-sorted)
- [CNT-4: Redirects come from data](#cnt-4-redirects-come-from-data)
- [CNT-5: An invariant the schema cannot express is a Node test](#cnt-5-an-invariant-the-schema-cannot-express-is-a-node-test)
- [CNT-6: Only db is durable state](#cnt-6-only-db-is-durable-state)

## CNT-1: The db folder is the only content

Every word a visitor reads, interface copy included, must come from `db/`: `site.json`, `person.json`, `links.json`, `projects.json`, `privacy.json` (the privacy policies of the projects' Google OAuth apps, [#113](https://github.com/martonpaulo/martonpaulo.github.io/issues/113)), and `copy.json` with every label, heading and template string, its placeholders such as `{givenName}` filled by `fill()` in `src/lib/copy.ts`; a string typed into a component is a defect, and the one exception is `astro.config.ts`, which imports `db/projects.json` and `db/site.json` directly because the config runs before collections exist.

- status: implemented
- guard: review
- paths: `db/**`, `src/components/**`, `src/pages/**`, `src/layouts/**`, `src/lib/copy.ts`
- decision: [#77](https://github.com/martonpaulo/martonpaulo.github.io/issues/77)

## CNT-2: The schema is the validation

A new field must be added to the zod schema in `src/content.config.ts` before it is used, so a wrong value fails `astro check` and the build.

- status: implemented
- guard: lint
- paths: `src/content.config.ts`, `db/**`
- decision: [#77](https://github.com/martonpaulo/martonpaulo.github.io/issues/77)

## CNT-3: Order is authored, not sorted

The loader records each entry's position in its file as `order`, and readers in `src/lib/db.ts` must sort by it, with `byYear()` and the score (`byScore()`, rule PRJ-7) as the only other orderings.

- status: implemented
- guard: review
- paths: `src/lib/db.ts`, `src/content.config.ts`, `db/**`
- decision: [#77](https://github.com/martonpaulo/martonpaulo.github.io/issues/77)

## CNT-4: Redirects come from data

The redirect lists must be derived from `db/projects.json` in `astro.config.ts` and left out of the sitemap and `robots.txt`: `/p/<slug>` sends a visitor to a project's live URL, and each old `/projects/<slug>/` and `/work/<slug>/` page leads to where the project now leads, as a page with `noindex`, a canonical link and a `meta` refresh, because the site is served DNS-only and no Cloudflare 301 rule can exist ([#57](https://github.com/martonpaulo/martonpaulo.github.io/issues/57)); since 2026-09-09 each sibling project is served on its own subdomain (`https://<product>.martonpaulo.com/`), so `live` links point there, and the old `martonpaulo.com/<repo>/` paths are gone and not redirected.

- status: implemented
- guard: lint
- paths: `astro.config.ts`, `db/projects.json`, `scripts/earlier-build-check.mjs`
- decision: [#57](https://github.com/martonpaulo/martonpaulo.github.io/issues/57)

## CNT-5: An invariant the schema cannot express is a Node test

An invariant of `db/` that the schema cannot express, such as unique slugs, a link or a note per project, or artwork on every home page project, must be a Node test in `tests/`, and no test checks framework behaviour or mirrors the schema.

- status: implemented
- guard: test
- paths: `tests/**`, `db/**`
- decision: [#77](https://github.com/martonpaulo/martonpaulo.github.io/issues/77)

## CNT-6: Only db is durable state

`db/` is canonical data and the only durable state, and `dist/`, `.astro/` and `node_modules/.astro/fonts` are reconstructible and must never be committed.

- status: implemented
- guard: review
- paths: `db/**`, `.gitignore`
- decision: [#77](https://github.com/martonpaulo/martonpaulo.github.io/issues/77)
