# Code rules

How the code is laid out, styled and built. Moved from `docs/patterns.md` and from the rules for
changes of `docs/design-system.md` ([#77](https://github.com/martonpaulo/martonpaulo.github.io/issues/77)).

## Contents

- [COD-1: Markup, style and logic are separate files](#cod-1-markup-style-and-logic-are-separate-files)
- [COD-2: Visual decisions are tokens](#cod-2-visual-decisions-are-tokens)
- [COD-3: Shared utilities before new rules](#cod-3-shared-utilities-before-new-rules)
- [COD-4: No script](#cod-4-no-script)
- [COD-5: SEO is owned by the layout](#cod-5-seo-is-owned-by-the-layout)
- [COD-6: Static output, trailing slashes](#cod-6-static-output-trailing-slashes)
- [COD-7: The share image mirrors the tokens](#cod-7-the-share-image-mirrors-the-tokens)
- [COD-8: A token name is a contract](#cod-8-a-token-name-is-a-contract)
- [COD-9: Node and TypeScript versions](#cod-9-node-and-typescript-versions)
- [COD-10: Sass only for breakpoints and nesting](#cod-10-sass-only-for-breakpoints-and-nesting)
- [COD-11: Dependency updates are manual](#cod-11-dependency-updates-are-manual)
- [COD-12: Fonts are not vendored](#cod-12-fonts-are-not-vendored)
- [COD-13: Expensive work stays out of hot paths](#cod-13-expensive-work-stays-out-of-hot-paths)
- [COD-14: A new pattern is raised first](#cod-14-a-new-pattern-is-raised-first)

## COD-1: Markup, style and logic are separate files

A component must be `Name.astro`, markup and prop wiring only, beside `Name.scss`, its styles, which are global, so every class is prefixed with the component's name in block__element--modifier form; page-level styles live in `src/styles/pages/`, and anything that computes lives in `src/lib/*.ts`, so a frontmatter block reads data and calls functions and does nothing else.

- status: implemented
- guard: review
- paths: `src/components/**`, `src/pages/**`, `src/layouts/**`, `src/styles/pages/**`, `src/lib/**`
- decision: [#77](https://github.com/martonpaulo/martonpaulo.github.io/issues/77)

## COD-2: Visual decisions are tokens

A new colour, font, radius, shadow or measure must be a token in `src/styles/tokens.scss`, held as a CSS custom property, with a row in the token table of `docs/design-system.md` written first, and components use only the variables: sizes use `rem` on the doubling scale `--space-1` … `--space-6`, breakpoints are the one Sass mixin in `src/styles/_breakpoints.scss`, so no width is repeated by hand, and there is no utility framework, no inline colour and no number typed into a component.

- status: implemented
- guard: review
- paths: `src/styles/**`, `src/components/**`, `docs/design-system.md`
- decision: [#77](https://github.com/martonpaulo/martonpaulo.github.io/issues/77)

## COD-3: Shared utilities before new rules

A new component must start from the shared utilities of `src/styles/utilities.scss` (`.container`, `.stack-center`, `.actions`, `.dot-list`, `.lede`, `.hero-summary`, `.centered-text`, `.section` and `.visually-hidden`), which cover the layouts every page repeats, before it adds rules of its own.

- status: implemented
- guard: review
- paths: `src/styles/utilities.scss`, `src/components/**`
- decision: [#77](https://github.com/martonpaulo/martonpaulo.github.io/issues/77)

## COD-4: No script

The site must ship no client JavaScript: a page change is the browser's own cross-document view transition (`@view-transition` in `src/styles/motion.scss`, rule UI-6), Astro's `<ClientRouter />` did this until 2026-09-13 and was removed because its module in `<head>` delayed the first paint on a throttled phone by 176 ms (FCP 956 → 780 ms), and a feature that needs a script says what it does that HTML and CSS cannot.

- status: implemented
- guard: review
- paths: `src/**`
- decision: [#77](https://github.com/martonpaulo/martonpaulo.github.io/issues/77)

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

The share image in `src/pages/og/site.png.ts` mirrors the tokens as constants, so when a token changes, those constants must change with it.

- status: implemented
- guard: review
- paths: `src/pages/og/site.png.ts`, `src/styles/tokens.scss`
- decision: [#77](https://github.com/martonpaulo/martonpaulo.github.io/issues/77)

## COD-8: A token name is a contract

The owner's other sites read the tokens and fonts each deploy publishes under `/design/` (built by `src/lib/design.ts`), so adding a token is free, while renaming or removing one must be announced to the sites that read these files before it ships, because their styles break silently otherwise.

- status: implemented
- guard: review
- paths: `src/lib/design.ts`, `src/styles/tokens.scss`, `tests/design.test.mjs`
- decision: [#77](https://github.com/martonpaulo/martonpaulo.github.io/issues/77)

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

The fonts are loaded from Fontsource under the SIL Open Font License and must not be vendored, so no notice file is needed; vendoring one would create that obligation.

- status: implemented
- guard: review
- paths: `package.json`, `src/lib/fonts.ts`
- decision: [#77](https://github.com/martonpaulo/martonpaulo.github.io/issues/77)

## COD-13: Expensive work stays out of hot paths

Expensive work must stay out of the build's hot paths: share images are the slowest step and are generated once per page, and a performance problem is measured before it is claimed, against a target of 100 in every Lighthouse category on the home page and a project page.

- status: implemented
- guard: review
- paths: `src/pages/og/**`, `src/lib/images.ts`
- decision: [#77](https://github.com/martonpaulo/martonpaulo.github.io/issues/77)

## COD-14: A new pattern is raised first

A change that would break one of these rules, or add a pattern no rule describes, must stop and ask the owner first, naming the existing pattern, the proposed one, and why the existing one does not fit; deviating is allowed, deviating silently is what produces two patterns.

- status: implemented
- guard: review
- paths: `src/**`, `db/**`, `tests/**`
- decision: [#77](https://github.com/martonpaulo/martonpaulo.github.io/issues/77)
