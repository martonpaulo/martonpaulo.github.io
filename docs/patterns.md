# Patterns this project repeats

`AGENTS.md` sends an agent here before it edits `db/`, `src/` or `tests/`.

## Contents

- [The patterns](#the-patterns)
- [The current projects and the home page](#the-current-projects-and-the-home-page)
- [Kinds and icons](#kinds-and-icons)
- [Earlier work](#earlier-work)
- [Interface rules](#interface-rules)
- [Toolchain](#toolchain)

## The patterns

These are the conventions the code already follows. A change that would break one, or establish a
new one, stops and asks the owner first, naming the existing pattern, the proposed one, and why the
existing one does not fit. Deviating is allowed; deviating silently is what produces two patterns.

- **The `db/` folder is the only content, including interface copy.** Every word a visitor reads
  comes from it: `site.json`, `person.json`, `links.json`, `projects.json`, and `copy.json` with
  every label, heading and template string. Placeholders like `{givenName}` are filled by `fill()` in `src/lib/copy.ts`.
  A string typed into a component is a defect. The one exception is `astro.config.ts`, which
  imports `db/projects.json` and `db/site.json` directly because the config runs before
  collections exist.
- **The schema is the validation.** A new field is added to the zod schema in
  `src/content.config.ts` before it is used, so a wrong value fails `astro check` and the build.
  Invariants zod cannot express (unique slugs, a link or a note per project, artwork on every
  home page project) are Node tests in `tests/`.
- **Order is authored, not sorted.** The loader records each entry's position in its file as
  `order`; readers in `src/lib/db.ts` sort by it, and `byYear()` and the score (`byScore()`, see
  [The current projects and the home page](#the-current-projects-and-the-home-page)) are the only
  other orderings.
- **Markup, style and logic are separate files.** A component is `Name.astro` (markup and prop
  wiring only) beside `Name.scss` (its styles, global, so every class is prefixed with the
  component's name in block__element--modifier form). Page-level styles live in
  `src/styles/pages/`. Anything that computes lives in `src/lib/*.ts` (`projects.ts`,
  `navigation.ts`, `links.ts`, `images.ts`, `pages.ts`, `person.ts`, `seo.ts`, `copy.ts`), so a
  frontmatter block reads data and calls functions and does nothing else.
- **Visual decisions are tokens.** `docs/design-system.md` explains them; `src/styles/tokens.scss` holds
  them as CSS custom properties; components use only the variables. Sizes use `rem` on a doubling
  scale (`--space-1` … `--space-6`). Breakpoints are the one Sass mixin, in
  `src/styles/_breakpoints.scss`, so no width is repeated by hand. No utility framework, no inline
  colours, no magic numbers.
- **Shared utilities before new rules.** `.container`, `.stack-center`, `.actions`, `.dot-list`,
  `.lede`, `.hero-summary`, `.centered-text`, `.section` and `.visually-hidden` in `src/styles/utilities.scss` cover the layouts
  every page repeats. A component reaches for them first.
- **Accessibility is part of the markup, not a pass afterwards.** Landmarks and skip link in the
  layout, `aria-current` on the active navigation and filter, one link per card named by the project
  name, followed by the words that it opens the project's own site when it does and decorative images with empty `alt`, headings in order with hidden
  ones where a section has no visible title, every control at least `--touch-target` tall, a
  visible focus ring in `--focus`, and every animation off under `prefers-reduced-motion`.
  A whole-card link is named by `aria-labelledby` pointing at its own heading, so the name is the
  visible one and the copy is not duplicated.
- **Responsive by measure, not by device.** Fluid type through `clamp()`, one card column on
  phones, two from `tablet`, three on `ultrawide` (three is the maximum by decision); the
  container widens on ultrawide instead of stretching the cards.
- **No script.** The site ships no client JavaScript. A page change is the browser's own
  cross-document view transition (`@view-transition` in `src/styles/motion.scss`), as described in
  [Design: Motion](design-system.md#motion). Astro's `<ClientRouter />` did this until 2026-09-13 and
  was removed because its module in `<head>` delayed the first paint on a throttled phone by
  176 ms (FCP 956 → 780 ms); a feature that needs a script must say what it does that HTML and CSS cannot.
- **SEO is owned by the layout.** `src/layouts/Base.astro` emits title, description, canonical,
  Open Graph, Twitter, JSON-LD (built in `src/lib/seo.ts`) and font preloads. A page passes
  `description` and optional extra JSON-LD; it never writes `<head>` tags. A project page passes
  its product's own card as `ogImage` (`projectShareImage()` in `src/lib/images.ts`); every other
  page, and a project page whose product has no card yet, shares `SHARE_IMAGE` (`/og/site.png`).
- **Every current project has its own card, drawn in its own repository.** The product's
  `design/social-card/social-card.html` is rendered to a 1200x630 JPEG and copied to
  `src/assets/cards/<slug>.jpg`, named by its slug; `tests/cards.test.mjs` fails when a current
  project has none, and `pnpm build-check` reads each project page's `og:image` and
  `twitter:image` (owner decision, 2026-11-26, [#63](https://github.com/martonpaulo/martonpaulo.github.io/issues/63), replacing «no per-page cards» of 2026-09-11 for project pages).
- **The site's share image is generated, never drawn by hand.** `src/pages/og/site.png.ts` renders
  the site's card with satori and resvg for every page but the project pages. It writes the copy over `src/assets/share/home-ground.png`, rendered
  by `pnpm share-ground` from `scripts/share-home/ground.html` (the page glow and every product's
  icon, `src/assets/share/<slug>.png`, on a wall in perspective), because satori cannot draw 3D
  transforms or blur. Re-render the ground when a product or its icon changes.
- **Project artwork is a real capture.** `src/assets/projects/<slug>.png` is a transparent PNG of
  the product's own interface cut into a rounded panel, or its app icon when there is no interface
  to capture. It is referenced from the project's `image` field in `db/projects.json` with an `alt` and a
  `fit`, and rendered through `<Image>` with the widths in `src/lib/images.ts`.
- **Static output, trailing slashes.** `trailingSlash: "always"` matches how GitHub Pages serves
  `directory` builds. Internal links end with `/`.
- **A project leads where it is best seen.** `src/lib/targets.ts` is the one rule, shared by the
  pages, the redirects and the checks: a current project with its own site links straight to it
  (↗, in a new tab) from its card and row, and has no page here; a current project without one has
  a page at `/<slug>/`; a retired one leads to its frozen build. A page's slug may be no path the
  site or a public repository with a site already answers (`tests/db.test.mjs`), and the build
  check fails on a page built for a project with its own site or a list linking an old page
  ([#57](https://github.com/martonpaulo/martonpaulo.github.io/issues/57)).
- **Redirects come from data.** `/p/<slug>` sends a visitor to a project's live URL, and each old
  `/projects/<slug>/` and `/work/<slug>/` page to where the project now leads (a page with
  `noindex`, a canonical link and a `meta` refresh: the site is served DNS-only, so no Cloudflare 301 rule
  can exist, and the page is the redirect, [#57](https://github.com/martonpaulo/martonpaulo.github.io/issues/57)); the lists are derived
  from `db/projects.json` in `astro.config.ts` and excluded from the sitemap and `robots.txt`.
  Since 2026-09-09 each sibling project is served on its own subdomain
  (`https://<product>.martonpaulo.com/`, one GitHub Pages custom domain per repository), so `live`
  links point there; `martonpaulo.com/<repo>/` paths are gone and are not redirected.

## The current projects and the home page

The current Projects are exactly the owner's list, written in `tests/db.test.mjs`; every other
Project is Earlier work ([#43](https://github.com/martonpaulo/martonpaulo.github.io/issues/43)).
Every current Project has a score from 0 to 100 (`projectScores()` in `src/lib/status.ts`, owner,
2026-11-26): real use 40 (log10 of 1 + stars × 10 + forks × 20 + release downloads, over the highest
among the current Projects), public availability 30 (a public repository, a live page on its own
subdomain of martonpaulo.com, a release with a file to download; one point each, over 3), work
invested 20 (log10 of 1 + closed issues + commits, over the highest) and recent activity 10 (commits
in the last 90 days over all commits), rounded. The home page shows the six with the highest score,
and the Projects list and each subject tab list every current Project in score order, ties broken by
name. The figures are recorded in `db/projects.json` as `metrics`, with the day they were read, by
`GH_TOKEN=… node scripts/metrics.mjs`, which reads each Project's `repo`; the build reads only the
recorded figures, so the same data always gives the same order, and the build check fails when the
rendered home page or Projects list differs from it. A row of the Projects list also shows the
recorded stars from 10 and downloads from 100, never forks, and the home cards show none
(`src/lib/figures.ts`, [#71](https://github.com/martonpaulo/martonpaulo.github.io/issues/71)). A Project whose repository is private has no `source` link and a `note`, and its page says
only what its README says; the build check fails when any page names such a repository.

## Kinds and icons

- **A Kind is a platform.** `projectKinds` in `src/lib/kinds.ts` lists them (web, macOS, iOS,
  typeface, library, browser extension, Supernote plugin, Supernote app, command-line tool); a game
  or an experiment takes the platform it runs on. A kind is a tag on a project's card and row, and
  `tests/db.test.mjs` fails on a kind no current project has
  ([#43](https://github.com/martonpaulo/martonpaulo.github.io/issues/43)).
- **A Subject is a tab.** Each current project has exactly one `subject`, from `projectSubjects`
  in `src/lib/subjects.ts` (Productivity, Design, Learning), and each subject is a
  tab at `/projects/<subject>/` (`subjectPath`); a retired project has none. `tests/db.test.mjs` fails on a
  current project without one or a subject with no current project, so no tab is empty. The old
  platform tabs, `/projects/kind/<kind>/`, redirect to `/projects/`
  ([#43](https://github.com/martonpaulo/martonpaulo.github.io/issues/43)), and the Supernote and AI
  tabs, folded into Productivity, redirect to it (`mergedSubjects`,
  [#69](https://github.com/martonpaulo/martonpaulo.github.io/issues/69)). Each tab's old address,
  `/projects/subject/<subject>/`, redirects to the new one, and no subject takes a name in
  `reservedProjectPaths` or a project's slug, whose old page address it would share
  ([#70](https://github.com/martonpaulo/martonpaulo.github.io/issues/70)).
- **A suite's kinds come from its repository.** A Project with `kindsFrom` names a file of its
  repository listing its tools (Ink Tools: `docs/tools.json`); `node scripts/kinds.mjs` writes
  `kinds` from it, skipping internal tools, and `pnpm kinds-check` fails when they differ.
- **Every row has an icon.** `src/assets/share/<slug>.png`, 208 px, for every current Project and
  every Earlier work entry; `tests/earlier.test.mjs` fails on a missing one. A product's own icon
  comes from its repository; `node scripts/icons.mjs <archive/site>` draws the rest from
  each archived folder's favicon, filling the square: a favicon that is already a tile becomes the
  whole icon, a mark on a transparent ground fills most of it on a ground of its own colour, and a
  bitmap under 64 px keeps the initial on a tile in the products' style
  ([#49](https://github.com/martonpaulo/martonpaulo.github.io/issues/49)).

## Earlier work

Retired products, older projects and course exercises are listed only on the Earlier work tab,
`/projects/earlier/`, never on the home page or the other tabs
([#42](https://github.com/martonpaulo/martonpaulo.github.io/issues/42)).

- **One list.** `db/earlier.json` is the only list, newest first. An entry is a Project of
  `db/projects.json` by `project` (name, tagline, kinds, icon and source come from there), or a
  frozen build with its own `name`, `tagline`, `kinds`, `source` and, inside a repository of
  exercises, `folder`. `slug` is its folder at `archive.martonpaulo.com`; `planned` marks one whose
  folder does not exist yet, which links to its live site until then. A Project is Earlier work
  exactly when its `status` is `discontinued`; `tests/earlier.test.mjs` checks both directions.
- **Agreement with the archive.** `pnpm archive-check` (`scripts/archive-check.mjs`) fails when a
  folder of `martonpaulo/archive`'s `site/` has no entry, or an entry has no folder and is
  not planned. Validate runs it on every push and Live every day, since a folder can be added
  without a commit here. An entry counts as archived only when its live address answers 200 (a
  redirect elsewhere): a folder that the archive's Cloudflare rule still redirects keeps its entry
  planned, so no row links to a 404 ([#43](https://github.com/martonpaulo/martonpaulo.github.io/issues/43)).
  The archive repository is private and CI holds no token for it, so a folder with no entry shows
  only where the clone works (the Mac). A cloud session's access may reach neither the archive nor
  martonpaulo.com; the check then prints `SKIPPED` and exits 0, and CI, which sets `CI`, fails
  that case instead ([#72](https://github.com/martonpaulo/martonpaulo.github.io/issues/72)).
- **Not indexed.** The tab carries `noindex` and is left out of the sitemap in `astro.config.ts`
  (a retired project has no page of its own since [#57](https://github.com/martonpaulo/martonpaulo.github.io/issues/57)), so martonpaulo/domain, which lists martonpaulo.com from the sitemap,
  does not list them either. `scripts/earlier-build-check.mjs` checks the build for this, and that
  no page links the archive's root, which serves nothing.
- **The period is the years of real work.** `period` comes from the original repository's history,
  never from its last change: only the owner's own commits count (no bot, no upstream author of a
  fork), no merge, no commit that changes only files describing the repository (README, LICENSE,
  CNAME, `AGENTS.md`, `CLAUDE.md`, `.github/`, `docs/`), and no commit made only to fit the
  portfolio or the archive (its subject names the archive, the portfolio, martonpaulo.com or a
  discontinuation). For a repository of exercises, only the entry's folder counts.
  `node scripts/earlier-periods.mjs <clones-dir>` recomputes every period from clones of the
  repositories and fails on a difference. A repository that is not public (Smart Desk) is skipped
  there and its period is recorded by hand by the same rule; a project with no history takes the
  year the owner gives.

## Interface rules

- Read `docs/design-system.md` before any visual change. It says what the site is meant to signify
  and why each token exists; a change that cannot be explained in its terms does not belong. The
  visual reference is seanhalpin.xyz; the owner's taste is minimal, personal and never template-like.
- `--text-muted` is the lightest text allowed on `--bg`, and `--tile-ink-muted` on a tile; check
  contrast before adding a lighter one.
- Keep visible copy in `db/copy.json`.
- Keep expensive work out of the build's hot paths: share images are the slowest step and are
  generated once per page.
- Measure before claiming a performance problem. The target is 100 in every Lighthouse category on
  the home page and a project page.
- After a visual change, look at the affected page in the dev server in light and dark schemes and
  at a narrow width before committing, and in one browser of each engine family (Chromium, Gecko,
  WebKit). The one browser automation is `pnpm layout-check` (`scripts/layout-check.mjs`), which
  renders the build in the installed Chrome through `playwright-core` and fails when the content's
  left edge or the Projects tab row moves between pages
  ([#43](https://github.com/martonpaulo/martonpaulo.github.io/issues/43)).

## Toolchain

- Node 22.12 or newer, even versions only. TypeScript stays on major 6 until `astro check` supports
  TypeScript 7; do not bump it to make the lockfile look current.
- Styles are Sass (`.scss`) only for the breakpoint mixin and nesting; tokens stay CSS custom
  properties.
- Dependency updates are manual: run `pnpm outdated`, update, run `pnpm validate`, commit.
- `db/` is canonical data and the only durable state. `dist/`, `.astro/` and
  `node_modules/.astro/fonts` are reconstructible and never committed.
- Add a Node test in `tests/` for an invariant of `db/` the schema cannot express. Do not test
  framework behavior or mirror the schema.
- The fonts are loaded from Fontsource under the SIL Open Font License and are not vendored, so no
  notice file is needed; vendoring one would create that obligation.
