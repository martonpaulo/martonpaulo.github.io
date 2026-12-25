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
- [CNT-7: The résumé is the approved file](#cnt-7-the-résumé-is-the-approved-file)

## CNT-1: The db folder is the only content

Every word a visitor reads, interface copy included, must come from `db/`: `site.json`, `person.json`, `links.json`, `projects.json`, `earlier.json`, `privacy.json` (the privacy policies of the projects with no site of their own, [#113](https://github.com/martonpaulo/martonpaulo.github.io/issues/113)), `demos.json` (the words and the example data of the small versions), `figures.json` (the counted numbers, rule PRJ-7) and `copy.json` with every label, heading and template string, its placeholders such as `{years}` filled by `fill()` in `src/lib/copy.ts`; a string typed into a component is a defect, and the one exception is `astro.config.ts`, which imports its data directly because the config runs before collections exist.

- status: implemented
- guard: review
- paths: `db/**`, `src/components/**`, `src/demos/**`, `src/pages/**`, `src/layouts/**`, `src/lib/copy.ts`
- decision: [#77](https://github.com/martonpaulo/martonpaulo.github.io/issues/77)

## CNT-2: The schema is the validation

A new field must be added to the zod schema in `src/content.config.ts` before it is used, so a wrong value fails `astro check` and the build.

- status: implemented
- guard: lint
- paths: `src/content.config.ts`, `db/**`
- decision: [#77](https://github.com/martonpaulo/martonpaulo.github.io/issues/77)

## CNT-3: Order is authored, not sorted

The loader records each entry's position in its file as `order`, and readers in `src/lib/db.ts` must sort by it; the one other order is the Projects table, which the number of closed issues sorts (rule PRJ-7).

- status: implemented
- guard: review
- paths: `src/lib/db.ts`, `src/content.config.ts`, `db/**`
- decision: [#124](https://github.com/martonpaulo/martonpaulo.github.io/issues/124)

## CNT-4: Redirects come from data

The redirect lists must be derived from `db/projects.json` and `src/lib/subjects.ts` in `astro.config.ts` and left out of the sitemap and `robots.txt`: `/p/<slug>/` sends a visitor to a project's live URL, every other old address of a project leads to its page or, once retired, to its frozen build (`oldPageTarget()` in `src/lib/targets.ts`), and the tabs the Projects page had until [#124](https://github.com/martonpaulo/martonpaulo.github.io/issues/124) lead to `/projects/`, each as a page with `noindex`, a canonical link and a `meta` refresh, because GitHub Pages sends no redirect of ours.

- status: implemented
- guard: lint
- paths: `astro.config.ts`, `db/projects.json`, `src/lib/subjects.ts`, `scripts/earlier-build-check.mjs`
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

## CNT-7: The résumé is the approved file

`public/marton-paulo-resume.pdf` must be the exact file the owner approved, in English and written outside this repository, always at the address `resume.path` of `db/site.json` gives, which the buttons of the home page and of Experience read; it holds no phone, no address beyond the city, no client name of ITX and nothing the Experience page could not say, with that page's titles and dates, so a change to `work` in `db/person.json` needs a new file, and a new file needs the owner's approval and its SHA-256 in `tests/resume.test.mjs`.

- status: implemented
- guard: test
- paths: `public/marton-paulo-resume.pdf`, `db/site.json`, `db/person.json`, `src/pages/index.astro`, `src/pages/about.astro`, `tests/resume.test.mjs`
- decision: [#129](https://github.com/martonpaulo/martonpaulo.github.io/issues/129)
