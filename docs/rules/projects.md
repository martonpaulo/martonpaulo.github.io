# Project rules

How the Projects, their cards, artwork, icons, order and Earlier work are kept. Moved from
`docs/patterns.md` ([#77](https://github.com/martonpaulo/martonpaulo.github.io/issues/77)).

## Contents

- [PRJ-1: Every current project has its own page](#prj-1-every-current-project-has-its-own-page)
- [PRJ-2: The site's share image is generated](#prj-2-the-sites-share-image-is-generated)
- [PRJ-3: A project has one picture](#prj-3-a-project-has-one-picture)
- [PRJ-4: One address for each project page](#prj-4-one-address-for-each-project-page)
- [PRJ-5: The current Projects are the owner's list](#prj-5-the-current-projects-are-the-owners-list)
- [PRJ-6: A private repository is not named](#prj-6-a-private-repository-is-not-named)
- [PRJ-7: Numbers are counted](#prj-7-numbers-are-counted)
- [PRJ-8: Stars and downloads show from a threshold](#prj-8-stars-and-downloads-show-from-a-threshold)
- [PRJ-9: A Kind is a platform](#prj-9-a-kind-is-a-platform)
- [PRJ-10: An old tab leads to the list](#prj-10-an-old-tab-leads-to-the-list)
- [PRJ-11: A suite's kinds come from its repository](#prj-11-a-suites-kinds-come-from-its-repository)
- [PRJ-12: Every row has an icon](#prj-12-every-row-has-an-icon)
- [PRJ-13: Earlier work is only on its page](#prj-13-earlier-work-is-only-on-its-page)
- [PRJ-14: One list of Earlier work](#prj-14-one-list-of-earlier-work)
- [PRJ-15: Earlier work agrees with the archive](#prj-15-earlier-work-agrees-with-the-archive)
- [PRJ-16: Earlier work is not indexed](#prj-16-earlier-work-is-not-indexed)
- [PRJ-17: The period is the years of real work](#prj-17-the-period-is-the-years-of-real-work)
- [PRJ-18: A small version works and says what it is](#prj-18-a-small-version-works-and-says-what-it-is)

## PRJ-1: Every current project has its own page

Every current project must have a page that says what it is, gives the visitor a small version to try, and tells the problem, what was built and what was decided, all from its `page` field in `db/projects.json`, and the page shares the product's own card, drawn in its own repository (`design/social-card/social-card.html`) and kept as a 1200x630 JPEG at `src/assets/cards/<slug>.jpg`; the tests fail when a current project has no page, picture or card, and `pnpm build-check` reads each page's `og:image` and `twitter:image`.

- status: implemented
- guard: test
- paths: `db/projects.json`, `src/components/ProjectPage.astro`, `src/assets/cards/**`, `tests/cards.test.mjs`, `tests/db.test.mjs`, `scripts/earlier-build-check.mjs`
- decision: [#124](https://github.com/martonpaulo/martonpaulo.github.io/issues/124)

## PRJ-2: The site's share image is generated

The site's share image must be generated, never drawn by hand: `src/pages/social-card.jpg.ts` renders it with satori and resvg from the copy and real screens of four products, `src/assets/screens/<slug>.webp`, for every page but the project pages; a screen is a capture of the running app, never a drawing or a mock-up.

- status: implemented
- guard: review
- paths: `src/pages/social-card.jpg.ts`, `src/assets/screens/**`
- decision: [#137](https://github.com/martonpaulo/martonpaulo.github.io/issues/137)

## PRJ-3: A project has one picture

`src/assets/art/<slug>.webp` must be the product's own drawing on a transparent ground, shown through `ProjectArt.astro` on the home page, in the Projects table and on the project's page; `pnpm card-art` draws it from the product's social card, the others were made once from the product's screen or icon, and the home page names its projects by slug in `db/copy.json`, each of them current and once.

- status: implemented
- guard: test
- paths: `src/assets/art/**`, `scripts/card-art/render.mjs`, `src/components/ProjectArt.astro`, `db/copy.json`, `tests/db.test.mjs`
- decision: [#124](https://github.com/martonpaulo/martonpaulo.github.io/issues/124)

## PRJ-4: One address for each project page

`src/lib/targets.ts` is the one rule, shared by the pages, the redirects and the checks, for where a project lives here, and every link to a project must follow it: GitHub redirects `martonpaulo.com/<repository>/` to the site a repository has of its own, so the page of a project with its own site is at `/projects/<slug>/`, the page of one without is at `/<slug>/`, a slug is no path the site or such a repository already answers, the other address redirects, and a retired project leads to its frozen build. A product identifier that is not its repository's name, such as `inktools`, has a redirect page to the product's own site, and one for its privacy page ([#119](https://github.com/martonpaulo/martonpaulo.github.io/issues/119)).

- status: implemented
- guard: test
- paths: `src/lib/targets.ts`, `tests/targets.test.mjs`, `tests/db.test.mjs`, `scripts/earlier-build-check.mjs`
- decision: [#124](https://github.com/martonpaulo/martonpaulo.github.io/issues/124)

## PRJ-5: The current Projects are the owner's list

The current Projects must be exactly the owner's list, written in `tests/db.test.mjs`, and every other Project is Earlier work.

- status: implemented
- guard: test
- paths: `tests/db.test.mjs`, `db/projects.json`
- decision: [#43](https://github.com/martonpaulo/martonpaulo.github.io/issues/43)

## PRJ-6: A private repository is not named

A Project whose repository is private has no `source` link and a `note`, and its page must say only what its README says; the build check fails when any page names such a repository.

- status: implemented
- guard: lint
- paths: `db/projects.json`, `scripts/earlier-build-check.mjs`
- decision: [#77](https://github.com/martonpaulo/martonpaulo.github.io/issues/77)

## PRJ-7: Numbers are counted

A number the site shows must come from a count, never from a text typed by hand: `GH_TOKEN=… node scripts/metrics.mjs` writes each project's `metrics` in `db/projects.json` and the totals of the account in `db/figures.json` with the day they were read, with the contribution calendar of the last months and the organizations contributed to in them, each with its picture in `src/assets/organizations/`, the weekly pass of the owner's main computer counts again with `node scripts/figures-refresh.mjs` and publishes only when a number changed, the day left out, and `pnpm validate` passed, any other end restoring those files ([#126](https://github.com/martonpaulo/martonpaulo.github.io/issues/126)), the build reads only those files, the number of projects is rounded down to the ten (`roundedCount()` in `src/lib/figures.ts`, so 29 reads 20+), the years of work are counted from `careerStart`, closed issues order the Projects table, the downloads on the home page are the sum of the projects' own (`downloadsOf()`, [#125](https://github.com/martonpaulo/martonpaulo.github.io/issues/125)), and the one number that comes from an employer is `teamsFigure` in `db/copy.json`, named with its source.

- status: implemented
- guard: test
- paths: `src/lib/figures.ts`, `scripts/metrics.mjs`, `scripts/figures-refresh.mjs`, `scripts/lib/figures-refresh.mjs`, `db/figures.json`, `db/projects.json`, `tests/figures.test.mjs`, `tests/figures-refresh.test.mjs`
- decision: [#124](https://github.com/martonpaulo/martonpaulo.github.io/issues/124)

## PRJ-8: Stars and downloads show from a threshold

A project's page must show its recorded stars only from 10 and its downloads only from 100, never its forks, and no list compares projects by them (`src/lib/figures.ts`).

- status: implemented
- guard: test
- paths: `src/lib/figures.ts`, `tests/figures.test.mjs`
- decision: [#71](https://github.com/martonpaulo/martonpaulo.github.io/issues/71)

## PRJ-9: A Kind is a platform

A Kind must be a platform, listed in `projectKinds` in `src/lib/kinds.ts` (web, macOS, iOS, typeface, library, browser extension, Supernote, command-line tool; one Supernote kind covers Ink Tools' plugins and apps, [#82](https://github.com/martonpaulo/martonpaulo.github.io/issues/82)), and a game or an experiment takes the platform it runs on; `tests/db.test.mjs` fails on a kind no current project has.

- status: implemented
- guard: test
- paths: `src/lib/kinds.ts`, `tests/db.test.mjs`
- decision: [#43](https://github.com/martonpaulo/martonpaulo.github.io/issues/43)

## PRJ-10: An old tab leads to the list

The Projects page is one table with no tab, so each address a tab had, by platform or by subject, must redirect to `/projects/` (`retiredSubjects` and `oldestSubjects` in `src/lib/subjects.ts`), and no project's slug takes one of those names (`reservedProjectPaths`).

- status: implemented
- guard: test
- paths: `src/lib/subjects.ts`, `astro.config.ts`, `tests/earlier.test.mjs`, `scripts/earlier-build-check.mjs`
- decision: [#124](https://github.com/martonpaulo/martonpaulo.github.io/issues/124)

## PRJ-11: A suite's kinds come from its repository

A Project with `kindsFrom` names a file of its repository listing its tools (Ink Tools: `docs/tools.json`), and its `kinds` must be written from it by `node scripts/kinds.mjs`, skipping internal tools, while `pnpm kinds-check` fails when they differ.

- status: implemented
- guard: lint
- paths: `scripts/kinds.mjs`, `db/projects.json`
- decision: [#77](https://github.com/martonpaulo/martonpaulo.github.io/issues/77)

## PRJ-12: Every row has an icon

Every current Project and every Earlier work entry must have its icon, `src/assets/share/<slug>.png`, 208 px, and `tests/earlier.test.mjs` fails on a missing one; a product's own icon comes from its repository, and `node scripts/icons.mjs <archive/site>` draws the rest from each archived folder's favicon, filling the square: a favicon that is already a tile becomes the whole icon, a mark on a transparent ground fills most of it on a ground of its own colour, and a bitmap under 64 px keeps the initial on a tile in the products' style; the list shows these drawn icons only for Projects, and every other Earlier work entry shows its initial on one plain tile ([#98](https://github.com/martonpaulo/martonpaulo.github.io/issues/98)).

- status: implemented
- guard: test
- paths: `src/assets/share/**`, `scripts/icons.mjs`, `tests/earlier.test.mjs`
- decision: [#49](https://github.com/martonpaulo/martonpaulo.github.io/issues/49)

## PRJ-13: Earlier work is only on its page

Retired products, older projects and course exercises must be listed only on the Earlier work page, `/projects/earlier/`, reached by one quiet link under the Projects table and never from the home page, the header or the footer.

- status: implemented
- guard: test
- paths: `src/lib/earlier.ts`, `src/pages/projects/earlier.astro`, `tests/status.test.mjs`
- decision: [#124](https://github.com/martonpaulo/martonpaulo.github.io/issues/124)

## PRJ-14: One list of Earlier work

`db/earlier.json` must be the only list of Earlier work, newest first: an entry is a Project of `db/projects.json` by `project` (name, tagline, kinds, icon and source come from there), or a frozen build with its own `name`, `tagline`, `kinds`, `source` and, inside a repository of exercises, `folder`; `slug` is its folder at `archive.martonpaulo.com`, `planned` marks one whose folder does not exist yet, which links to its live site until then, and a Project is Earlier work exactly when its `status` is `discontinued`, which `tests/earlier.test.mjs` checks in both directions.

- status: implemented
- guard: test
- paths: `db/earlier.json`, `tests/earlier.test.mjs`
- decision: [#42](https://github.com/martonpaulo/martonpaulo.github.io/issues/42)

## PRJ-15: Earlier work agrees with the archive

`pnpm archive-check` (`scripts/archive-check.mjs`) must fail when a folder of `martonpaulo/archive`'s `site/` has no entry, or an entry has no folder and is not planned; Validate runs it on every push and Live every day, since a folder can be added without a commit here, an entry counts as archived only when its live address answers 200 (a redirect elsewhere), so a folder the archive's Cloudflare rule still redirects keeps its entry planned and no row links to a 404, and because the archive repository is private and CI holds no token for it, a folder with no entry shows only where the clone works (the Mac), while a session that reaches neither the archive nor martonpaulo.com prints `SKIPPED` and exits 0, and CI, which sets `CI`, fails that case instead ([#72](https://github.com/martonpaulo/martonpaulo.github.io/issues/72)).

- status: implemented
- guard: test
- paths: `scripts/archive-check.mjs`, `tests/archive-check.test.mjs`, `.github/workflows/live.yml`
- decision: [#43](https://github.com/martonpaulo/martonpaulo.github.io/issues/43)

## PRJ-16: Earlier work is not indexed

The Earlier work page must carry `noindex` and be left out of the sitemap in `astro.config.ts` (a retired project has no page of its own since [#57](https://github.com/martonpaulo/martonpaulo.github.io/issues/57)), so martonpaulo/domain, which lists martonpaulo.com from the sitemap, does not list it either; `scripts/earlier-build-check.mjs` checks the build for this, and that no page links the archive's root, which serves nothing.

- status: implemented
- guard: lint
- paths: `astro.config.ts`, `scripts/earlier-build-check.mjs`
- decision: [#42](https://github.com/martonpaulo/martonpaulo.github.io/issues/42)

## PRJ-17: The period is the years of real work

`period` must come from the original repository's history, never from its last change: only the owner's own commits count (no bot, no upstream author of a fork), no merge, no commit that changes only files describing the repository (README, LICENSE, CNAME, `AGENTS.md`, `CLAUDE.md`, `.github/`, `docs/`), and no commit made only to fit the portfolio or the archive (its subject names the archive, the portfolio, martonpaulo.com or a discontinuation); for a repository of exercises only the entry's folder counts, `node scripts/earlier-periods.mjs <clones-dir>` recomputes every period from clones of the repositories and fails on a difference, a repository that is not public (Smart Desk) is skipped there and its period recorded by hand by the same rule, and a project with no history takes the year the owner gives.

- status: implemented
- guard: review
- paths: `scripts/earlier-periods.mjs`, `db/earlier.json`, `src/content.config.ts`
- decision: [#77](https://github.com/martonpaulo/martonpaulo.github.io/issues/77)

## PRJ-18: A small version works and says what it is

A small version in `src/demos/` must do the one thing its product does, with data from `db/demos.json` that names no real person, work with a pointer, a finger and a keyboard, never claim to be the full product, and answer in `pnpm demos-check`, which clicks every one and fails on a project that has no check.

- status: implemented
- guard: lint
- paths: `src/demos/**`, `db/demos.json`, `scripts/demos-check.mjs`
- decision: [#124](https://github.com/martonpaulo/martonpaulo.github.io/issues/124)
