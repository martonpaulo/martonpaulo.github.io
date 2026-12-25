# Code rules

How the code is laid out, styled and built. Moved from `docs/patterns.md` and from the rules for
changes of `docs/design-system.md` ([#77](https://github.com/martonpaulo/martonpaulo.github.io/issues/77)).

## Contents

- [COD-1: Markup, style and logic are separate files](#cod-1-markup-style-and-logic-are-separate-files)
- [COD-2: Visual decisions are tokens](#cod-2-visual-decisions-are-tokens)
- [COD-3: Shared utilities before new rules](#cod-3-shared-utilities-before-new-rules)
- [COD-4: A script only where a visitor plays](#cod-4-a-script-only-where-a-visitor-plays)
- [COD-5: SEO is owned by the layout](#cod-5-seo-is-owned-by-the-layout)
- [COD-6: Static output, trailing slashes](#cod-6-static-output-trailing-slashes)
- [COD-7: The share image mirrors the tokens](#cod-7-the-share-image-mirrors-the-tokens)
- [COD-8: A published token is a contract](#cod-8-a-published-token-is-a-contract)
- [COD-9: Node and TypeScript versions](#cod-9-node-and-typescript-versions)
- [COD-10: Sass only for breakpoints and nesting](#cod-10-sass-only-for-breakpoints-and-nesting)
- [COD-11: Dependency updates are manual](#cod-11-dependency-updates-are-manual)
- [COD-12: Fonts are not vendored](#cod-12-fonts-are-not-vendored)
- [COD-13: Expensive work stays out of hot paths](#cod-13-expensive-work-stays-out-of-hot-paths)
- [COD-14: A new pattern is raised first](#cod-14-a-new-pattern-is-raised-first)

## COD-1: Markup, style and logic are separate files

A component must be `Name.astro`, markup and prop wiring only, beside `Name.scss`, its styles, which are global, so every class is prefixed with the component's name in block__element--modifier form; page-level styles live in `src/styles/pages/`, each project's small version is `Name.astro`, `Name.scss` and `<slug>.ts` in `src/demos/` (rule PRJ-18), and anything that computes lives in `src/lib/*.ts`, so a frontmatter block reads data and calls functions and does nothing else.

- status: implemented
- guard: review
- paths: `src/components/**`, `src/demos/**`, `src/pages/**`, `src/layouts/**`, `src/styles/pages/**`, `src/lib/**`
- decision: [#77](https://github.com/martonpaulo/martonpaulo.github.io/issues/77)

## COD-2: Visual decisions are tokens

A new color, font, type size, radius or shadow must be a token in `src/styles/tokens.scss`, held as a CSS custom property, with a row in the token table of `docs/design-system.md`, and components use only the variables; breakpoints are the one Sass mixin in `src/styles/_breakpoints.scss`, there is no utility framework, and the one exception is `src/demos/`, where a small version draws its own product and so writes that product's colors in its own file.

- status: implemented
- guard: review
- paths: `src/styles/**`, `src/components/**`, `src/demos/**`, `docs/design-system.md`
- decision: [#124](https://github.com/martonpaulo/martonpaulo.github.io/issues/124)

## COD-3: Shared utilities before new rules

A new component must start from the shared utilities of `src/styles/utilities.scss` (`.band` and its grounds, `.split`, `.lede`, `.note`, `.accent`, `.actions`, `.links`, `.nowrap` and `.visually-hidden`), which cover the layouts every page repeats, before it adds rules of its own.

- status: implemented
- guard: review
- paths: `src/styles/utilities.scss`, `src/components/**`
- decision: [#124](https://github.com/martonpaulo/martonpaulo.github.io/issues/124)

## COD-4: A script only where a visitor plays

The client JavaScript must be only what a visitor touches: the small versions of `src/demos/`, the opening of the home page (`src/components/Stage.ts`) and the sort of the Projects table (`src/components/ProjectTable.ts`), each a typed file with no framework that loads only on its own page; every word, link and number is in the HTML before any script runs, a page without scripts shows the project's picture in place of its small version, no script makes a request to another origin, and a page change stays the browser's own view transition, because a client router delayed the first paint on a throttled phone by 176 ms.

- status: implemented
- guard: review
- paths: `src/demos/**`, `src/components/Stage.ts`, `src/components/ProjectTable.ts`
- decision: [#124](https://github.com/martonpaulo/martonpaulo.github.io/issues/124)

## COD-5: SEO is owned by the layout

A page must never write `<head>` tags: `src/layouts/Base.astro` emits title, description, canonical, Open Graph, Twitter, JSON-LD (built in `src/lib/seo.ts`) and font preloads, and a page passes only `description`, optional extra JSON-LD and, for a project page, its card as `ogImage` (rule PRJ-1).

- status: implemented
- guard: review
- paths: `src/layouts/Base.astro`, `src/lib/seo.ts`, `src/pages/**`
- decision: [#77](https://github.com/martonpaulo/martonpaulo.github.io/issues/77)

## COD-6: Static output, trailing slashes

Internal links must end with `/`, since `trailingSlash: "always"` matches how GitHub Pages serves `directory` builds.

- status: implemented
- guard: review
- paths: `astro.config.ts`, `src/**`
- decision: [#77](https://github.com/martonpaulo/martonpaulo.github.io/issues/77)

## COD-7: The share image mirrors the tokens

The share image in `src/pages/social-card.jpg.ts` repeats the colors of the tokens as constants, because satori reads no CSS variable, so a change of a token must change those constants too.

- status: implemented
- guard: review
- paths: `src/pages/social-card.jpg.ts`, `src/styles/tokens.scss`
- decision: [#124](https://github.com/martonpaulo/martonpaulo.github.io/issues/124)

## COD-8: A published token is a contract

The owner's other sites read the tokens and fonts each deploy publishes under `/design/`, built by `src/lib/design.ts` from `src/design/tokens.scss`, which is a file apart from this site's own tokens since [#124](https://github.com/martonpaulo/martonpaulo.github.io/issues/124), so renaming, removing or changing one must be announced to the sites that read these files before it is published, because their styles break silently otherwise.

- status: implemented
- guard: test
- paths: `src/lib/design.ts`, `src/design/tokens.scss`, `tests/design.test.mjs`
- decision: [#124](https://github.com/martonpaulo/martonpaulo.github.io/issues/124)

## COD-9: Node and TypeScript versions

The project runs on Node 22.12 or newer, even versions only, and TypeScript must stay on major 6 until `astro check` supports TypeScript 7, never bumped only to make the lockfile look current.

- status: implemented
- guard: review
- paths: `package.json`
- decision: [#77](https://github.com/martonpaulo/martonpaulo.github.io/issues/77)

## COD-10: Sass only for breakpoints and nesting

Styles are Sass (`.scss`) only for the breakpoint mixin and nesting, and tokens must stay CSS custom properties.

- status: implemented
- guard: review
- paths: `src/styles/**`
- decision: [#77](https://github.com/martonpaulo/martonpaulo.github.io/issues/77)

## COD-11: Dependency updates are manual

A dependency update must be made by hand: run `pnpm outdated`, update, run `pnpm validate`, commit, while `.github/dependabot.yml` proposes weekly grouped updates without major versions (rule HST-9).

- status: implemented
- guard: review
- paths: `package.json`, `pnpm-lock.yaml`
- decision: [#77](https://github.com/martonpaulo/martonpaulo.github.io/issues/77)

## COD-12: Fonts are not vendored

The fonts are loaded from Fontsource under the SIL Open Font License and must not be vendored, but for the cut of Moon Uniform that its own small version needs, whose license is named in `NOTICE.md`.

- status: implemented
- guard: review
- paths: `package.json`, `src/lib/fonts.ts`, `src/demos/assets/**`, `NOTICE.md`
- decision: [#124](https://github.com/martonpaulo/martonpaulo.github.io/issues/124)

## COD-13: Expensive work stays out of hot paths

Expensive work must stay out of the build's hot paths: share images are the slowest step and are generated once per page, and a performance problem is measured before it is claimed, against a target of 100 in every Lighthouse category on the home page and a project page.

- status: implemented
- guard: review
- paths: `src/pages/social-card.jpg.ts`, `src/lib/images.ts`
- decision: [#77](https://github.com/martonpaulo/martonpaulo.github.io/issues/77)

## COD-14: A new pattern is raised first

A change that would break one of these rules, or add a pattern no rule describes, must stop and ask the owner first, naming the existing pattern, the proposed one, and why the existing one does not fit; deviating is allowed, deviating silently is what produces two patterns.

- status: implemented
- guard: review
- paths: `src/**`, `db/**`, `tests/**`
- decision: [#77](https://github.com/martonpaulo/martonpaulo.github.io/issues/77)
