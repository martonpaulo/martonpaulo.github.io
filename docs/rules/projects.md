# Project rules

How the Projects, their cards, artwork, icons, order and Earlier work are kept. Moved from
`docs/patterns.md` ([#77](https://github.com/martonpaulo/martonpaulo.github.io/issues/77)).

## Contents

- [PRJ-1: Every current project has its own card](#prj-1-every-current-project-has-its-own-card)
- [PRJ-2: The site's share image is generated](#prj-2-the-sites-share-image-is-generated)
- [PRJ-3: Project artwork is a real capture](#prj-3-project-artwork-is-a-real-capture)
- [PRJ-4: A project leads where it is best seen](#prj-4-a-project-leads-where-it-is-best-seen)
- [PRJ-5: The current Projects are the owner's list](#prj-5-the-current-projects-are-the-owners-list)
- [PRJ-6: A private repository is not named](#prj-6-a-private-repository-is-not-named)
- [PRJ-7: The score orders the current Projects](#prj-7-the-score-orders-the-current-projects)
- [PRJ-8: A row shows its figures from a threshold](#prj-8-a-row-shows-its-figures-from-a-threshold)
- [PRJ-9: A Kind is a platform](#prj-9-a-kind-is-a-platform)
- [PRJ-10: A Subject is a tab](#prj-10-a-subject-is-a-tab)
- [PRJ-11: A suite's kinds come from its repository](#prj-11-a-suites-kinds-come-from-its-repository)
- [PRJ-12: Every row has an icon](#prj-12-every-row-has-an-icon)
- [PRJ-13: Earlier work is only on its tab](#prj-13-earlier-work-is-only-on-its-tab)
- [PRJ-14: One list of Earlier work](#prj-14-one-list-of-earlier-work)
- [PRJ-15: Earlier work agrees with the archive](#prj-15-earlier-work-agrees-with-the-archive)
- [PRJ-16: Earlier work is not indexed](#prj-16-earlier-work-is-not-indexed)
- [PRJ-17: The period is the years of real work](#prj-17-the-period-is-the-years-of-real-work)

## PRJ-1: Every current project has its own card

Every current project must have its own card, drawn in its own repository: the product's `design/social-card/social-card.html` is rendered to a 1200x630 JPEG and copied to `src/assets/cards/<slug>.jpg`, named by its slug, a project page passes it as `ogImage` (`projectShareImage()` in `src/lib/images.ts`), and every other page, and a project page whose product has no card yet, shares `SHARE_IMAGE` (`/og/site.png`); `tests/cards.test.mjs` fails when a current project has none, and `pnpm build-check` reads each project page's `og:image` and `twitter:image` (owner decision, 2026-11-26, replacing «no per-page cards» of 2026-09-11 for project pages). The card a project page shows links to its full-size file, with no script (`tests/pages.test.mjs`, [#122](https://github.com/martonpaulo/martonpaulo.github.io/issues/122)).

- status: partial
- guard: test
- paths: `src/assets/cards/**`, `src/lib/images.ts`, `tests/cards.test.mjs`, `tests/pages.test.mjs`, `scripts/earlier-build-check.mjs`
- decision: [#63](https://github.com/martonpaulo/martonpaulo.github.io/issues/63)

## PRJ-2: The site's share image is generated

The site's share image must be generated, never drawn by hand: `src/pages/og/site.png.ts` renders it with satori and resvg for every page but the project pages, writing the copy over `src/assets/share/home-ground.png`, rendered by `pnpm share-ground` from `scripts/share-home/ground.html` (the page glow and every product's icon, `src/assets/share/<slug>.png`, on a wall in perspective) because satori cannot draw 3D transforms or blur, and the ground is rendered again when a product or its icon changes.

- status: implemented
- guard: review
- paths: `src/pages/og/site.png.ts`, `src/assets/share/home-ground.png`, `scripts/share-home/ground.html`
- decision: [#77](https://github.com/martonpaulo/martonpaulo.github.io/issues/77)

## PRJ-3: Project artwork is a real capture

`src/assets/projects/<slug>.png` must be a transparent PNG of the product's own interface cut into a rounded panel, or its app icon when there is no interface to capture, referenced from the project's `image` field in `db/projects.json` with an `alt` and a `fit`, and rendered through `<Image>` with the widths in `src/lib/images.ts`.

- status: implemented
- guard: review
- paths: `src/assets/projects/**`, `db/projects.json`, `src/lib/images.ts`
- decision: [#77](https://github.com/martonpaulo/martonpaulo.github.io/issues/77)

## PRJ-4: A project leads where it is best seen

`src/lib/targets.ts` is the one rule, shared by the pages, the redirects and the checks, for where a project leads, and every link to a project must follow it: a current project with its own site links straight to it (↗, in a new tab) from its card and row and has no page here, a current project without one has a page at `/<slug>/`, a retired one leads to its frozen build, a page's slug is no path the site or a public repository with a site already answers (`tests/db.test.mjs`), and the build check fails on a page built for a project with its own site or a list linking an old page.

- status: implemented
- guard: test
- paths: `src/lib/targets.ts`, `tests/db.test.mjs`, `scripts/earlier-build-check.mjs`
- decision: [#57](https://github.com/martonpaulo/martonpaulo.github.io/issues/57)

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

## PRJ-7: The score orders the current Projects

Every current Project has a score from 0 to 100 (`projectScores()` in `src/lib/status.ts`): real use 40 (log10 of 1 + stars × 10 + forks × 20 + release downloads, over the highest among the current Projects), public availability 30 (a public repository, a live page on its own subdomain of martonpaulo.com, a release with a file to download; one point each, over 3), work invested 20 (log10 of 1 + closed issues + commits, over the highest) and recent activity 10 (commits in the last 90 days over all commits), rounded; the home page must show the six with the highest score, and the Projects list and each subject tab list every current Project in score order, ties broken by name, from the figures recorded in `db/projects.json` as `metrics` with the day they were read by `GH_TOKEN=… node scripts/metrics.mjs`, which reads each Project's `repo`, so the build reads only recorded figures, the same data always gives the same order, and the build check fails when the rendered home page or Projects list differs from it (owner, 2026-11-26).

- status: implemented
- guard: test
- paths: `src/lib/status.ts`, `scripts/metrics.mjs`, `db/projects.json`, `tests/status.test.mjs`
- decision: [#43](https://github.com/martonpaulo/martonpaulo.github.io/issues/43)

## PRJ-8: A row shows its figures from a threshold

A row of the Projects list must show the recorded stars from 10 and downloads from 100, never forks, on the name's line after the name, each with its unit word (`29 stars · 442 downloads`, [#83](https://github.com/martonpaulo/martonpaulo.github.io/issues/83)), and the home cards show none (`src/lib/figures.ts`).

- status: implemented
- guard: test
- paths: `src/lib/figures.ts`, `tests/figures.test.mjs`
- decision: [#71](https://github.com/martonpaulo/martonpaulo.github.io/issues/71)

## PRJ-9: A Kind is a platform

A Kind must be a platform, listed in `projectKinds` in `src/lib/kinds.ts` (web, macOS, iOS, typeface, library, browser extension, Supernote, command-line tool; one Supernote kind covers Ink Tools' plugins and apps, [#82](https://github.com/martonpaulo/martonpaulo.github.io/issues/82)), and a game or an experiment takes the platform it runs on; a kind is a tag on a project's card and row, and `tests/db.test.mjs` fails on a kind no current project has.

- status: implemented
- guard: test
- paths: `src/lib/kinds.ts`, `tests/db.test.mjs`
- decision: [#43](https://github.com/martonpaulo/martonpaulo.github.io/issues/43)

## PRJ-10: A Subject is a tab

Each current project must have exactly one `subject`, from `projectSubjects` in `src/lib/subjects.ts` (Productivity, Design, Learning), and each subject is a tab at `/projects/<subject>/` (`subjectPath`), while a retired project has none; `tests/db.test.mjs` fails on a current project without one or a subject with no current project, so no tab is empty, the old platform tabs (`/projects/kind/<kind>/`) redirect to `/projects/`, the Supernote and AI tabs, folded into Productivity, redirect to it (`mergedSubjects`, [#69](https://github.com/martonpaulo/martonpaulo.github.io/issues/69)), each tab's old address (`/projects/subject/<subject>/`) redirects to the new one, and no subject takes a name in `reservedProjectPaths` or a project's slug, whose old page address it would share ([#70](https://github.com/martonpaulo/martonpaulo.github.io/issues/70)).

- status: implemented
- guard: test
- paths: `src/lib/subjects.ts`, `tests/db.test.mjs`, `tests/earlier.test.mjs`
- decision: [#43](https://github.com/martonpaulo/martonpaulo.github.io/issues/43)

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

## PRJ-13: Earlier work is only on its tab

Retired products, older projects and course exercises must be listed only on the Earlier work tab, `/projects/earlier/`, never on the home page or the other tabs.

- status: implemented
- guard: test
- paths: `src/lib/earlier.ts`, `tests/status.test.mjs`
- decision: [#42](https://github.com/martonpaulo/martonpaulo.github.io/issues/42)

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

The Earlier work tab must carry `noindex` and be left out of the sitemap in `astro.config.ts` (a retired project has no page of its own since [#57](https://github.com/martonpaulo/martonpaulo.github.io/issues/57)), so martonpaulo/domain, which lists martonpaulo.com from the sitemap, does not list them either; `scripts/earlier-build-check.mjs` checks the build for this, and that no page links the archive's root, which serves nothing.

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
