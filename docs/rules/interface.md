# Interface rules

How the site looks, moves and answers the hand. Moved from `docs/patterns.md` and
`docs/design-system.md` ([#77](https://github.com/martonpaulo/martonpaulo.github.io/issues/77));
`docs/design-system.md` keeps what the site should signify and what each token means.

## Contents

- [UI-1: Accessibility is part of the markup](#ui-1-accessibility-is-part-of-the-markup)
- [UI-2: Responsive by measure, not by device](#ui-2-responsive-by-measure-not-by-device)
- [UI-3: A visual change follows the design intent](#ui-3-a-visual-change-follows-the-design-intent)
- [UI-4: The muted inks are the contrast floors](#ui-4-the-muted-inks-are-the-contrast-floors)
- [UI-5: A visual change is looked at before it is committed](#ui-5-a-visual-change-is-looked-at-before-it-is-committed)
- [UI-6: Motion answers the hand](#ui-6-motion-answers-the-hand)
- [UI-7: One system of interaction states](#ui-7-one-system-of-interaction-states)
- [UI-8: Nothing grows or moves under the pointer](#ui-8-nothing-grows-or-moves-under-the-pointer)
- [UI-9: One focus ring](#ui-9-one-focus-ring)
- [UI-10: Current wins](#ui-10-current-wins)
- [UI-11: Disabled controls](#ui-11-disabled-controls)
- [UI-12: A state changes only paint](#ui-12-a-state-changes-only-paint)
- [UI-13: One light scheme](#ui-13-one-light-scheme)
- [UI-15: No bracket and no middle dot in a label](#ui-15-no-bracket-and-no-middle-dot-in-a-label)
- [UI-19: One pair of typefaces](#ui-19-one-pair-of-typefaces)
- [UI-20: A header in the page](#ui-20-a-header-in-the-page)
- [UI-21: Earlier work rows are quieter](#ui-21-earlier-work-rows-are-quieter)
- [UI-23: Copy in the first person, plain and short](#ui-23-copy-in-the-first-person-plain-and-short)
- [UI-24: What is deliberately absent](#ui-24-what-is-deliberately-absent)
- [UI-25: Text fills its column](#ui-25-text-fills-its-column)
- [UI-26: One left edge](#ui-26-one-left-edge)
- [UI-27: A project brings two colors](#ui-27-a-project-brings-two-colors)
- [UI-28: Every page loads whole and fast](#ui-28-every-page-loads-whole-and-fast)

## UI-1: Accessibility is part of the markup

Accessibility must be part of the markup, not a pass afterwards: landmarks and a skip link in the layout, `aria-current` on the active menu item, `aria-pressed` on the chosen option of a group, one link per project named by the project's name, decorative images with empty `alt`, headings in order, one `h1` per page, every control at least `--touch-target` (2.75 rem, 44 px) tall and usable without a pointer, a visible focus ring in `--focus`, a live region for what a small version changes, and every animation off under `prefers-reduced-motion`.

- status: implemented
- guard: review
- paths: `src/layouts/**`, `src/components/**`, `src/demos/**`, `src/pages/**`
- decision: [#77](https://github.com/martonpaulo/martonpaulo.github.io/issues/77)

## UI-2: Responsive by measure, not by device

Layout must respond by measure, not by device: type and gutters are fluid through `clamp()`, a page fills the window to its gutter at every width, the phone has an order and a size of its own and is not the desktop made narrow, and the breakpoints are `tablet` at 37.5 rem, where two things fit side by side, and `desktop` at 62.5 rem, where a text fits beside its demonstration.

- status: implemented
- guard: lint
- paths: `src/styles/_breakpoints.scss`, `src/styles/tokens.scss`, `src/components/**`, `scripts/layout-check.mjs`
- decision: [#124](https://github.com/martonpaulo/martonpaulo.github.io/issues/124)

## UI-3: A visual change follows the design intent

A visual change must be explainable in the terms of `docs/design-system.md`, which says what the site is meant to signify and why each token exists, or it does not belong.

- status: implemented
- guard: review
- paths: `docs/design-system.md`, `src/styles/**`, `src/components/**`
- decision: [#124](https://github.com/martonpaulo/martonpaulo.github.io/issues/124)

## UI-4: The muted inks are the contrast floors

`--text-muted` is the lightest text allowed on each ground, and it has one value on light grounds and one on deep ones (`on-deep` in `src/styles/_states.scss`), so a lighter one must not be added before its contrast is checked: text keeps at least 4.5:1, and large text and controls at least 3:1, on the page, on the mint and on every project's two colors.

- status: implemented
- guard: test
- paths: `src/styles/tokens.scss`, `src/styles/_states.scss`, `tests/contrast.test.mjs`, `tests/states.test.mjs`
- decision: [#124](https://github.com/martonpaulo/martonpaulo.github.io/issues/124)

## UI-5: A visual change is looked at before it is committed

After a visual change, the affected page must be looked at on a phone's width and on a desktop's before the commit, and the gate renders the build in Chrome through `playwright-core`: `pnpm layout-check` fails when the left edge moves, a page is wider than its window or a picture leaves its box, `pnpm demos-check` when a small version does not answer, and `pnpm engines-check` repeats the page frame in Chromium, WebKit and Firefox.

- status: implemented
- guard: lint
- paths: `scripts/layout-check.mjs`, `scripts/demos-check.mjs`, `scripts/engines-check.mjs`, `src/styles/**`
- decision: [#124](https://github.com/martonpaulo/martonpaulo.github.io/issues/124)

## UI-6: Motion answers the hand

Motion must only answer what a visitor does, or be the product itself inside a small version: a control changes its color in `--duration`, pages change through the browser's own short fade, nothing enters on load or on scroll, a small version that moves by itself runs only while it is on the screen, and under `prefers-reduced-motion` nothing moves unless it was asked to.

- status: implemented
- guard: review
- paths: `src/styles/motion.scss`, `src/demos/**`
- decision: [#124](https://github.com/martonpaulo/martonpaulo.github.io/issues/124)

## UI-7: One system of interaction states

Every control must take its look from one system ([#45](https://github.com/martonpaulo/martonpaulo.github.io/issues/45)): each look is a `--state-*` or `--focus-*` token in `src/styles/tokens.scss`, each family's state rules are one mixin in `src/styles/_states.scss`, a ground that is deep or a panel that is light gives the tokens new values through `on-deep` and `on-light`, and the family table in `docs/design-system.md` says which family takes which tokens; `tests/states.test.mjs` fails on a state rule outside the tokens, and `pnpm state-check` sorts every control of every page into a family and renders each one in each state, failing when a hover does not show, keyboard focus draws no ring, a current control changes under hover, focus or press, or a label falls under its contrast against the pixels behind it.

- status: implemented
- guard: test
- paths: `src/styles/_states.scss`, `src/styles/tokens.scss`, `src/demos/**`, `tests/states.test.mjs`, `scripts/state-check.mjs`
- decision: [#52](https://github.com/martonpaulo/martonpaulo.github.io/issues/52)

## UI-8: Nothing grows or moves under the pointer

A control must keep its size and its place in every state: hover changes its fill or the line under its words, a press darkens it where it is, and no card, picture or button grows, lifts or slides.

- status: implemented
- guard: test
- paths: `src/styles/_states.scss`, `tests/states.test.mjs`
- decision: [#124](https://github.com/martonpaulo/martonpaulo.github.io/issues/124)

## UI-9: One focus ring

Every control on every ground must show one focus ring, `--focus-ring` (three hairlines of `--focus`, the ink on a light ground and white on a deep one) at `--focus-ring-offset`, which keeps over 3:1 and is never removed without a replacement.

- status: implemented
- guard: lint
- paths: `src/styles/_states.scss`, `src/styles/tokens.scss`, `scripts/state-check.mjs`
- decision: [#45](https://github.com/martonpaulo/martonpaulo.github.io/issues/45)

## UI-10: Current wins

The menu item in view and the chosen option of a group carry `aria-current` or `aria-pressed` and the one strong fill, which no hover uses, and current must win over hover, focus and press: the hover and press rules match only a control that is neither current nor disabled, so no rule order can repaint a current one, and pointing at, focusing or pressing it only adds `--state-hover-ring`.

- status: implemented
- guard: test
- paths: `src/styles/_states.scss`, `tests/states.test.mjs`, `scripts/state-check.mjs`
- decision: [#52](https://github.com/martonpaulo/martonpaulo.github.io/issues/52)

## UI-11: Disabled controls

A disabled control must be faded to `--state-disabled-opacity`, show `cursor: not-allowed`, stay announced, and be skipped by every hover rule.

- status: implemented
- guard: lint
- paths: `src/styles/base.scss`, `src/styles/_states.scss`, `scripts/state-check.mjs`
- decision: [#45](https://github.com/martonpaulo/martonpaulo.github.io/issues/45)

## UI-12: A state changes only paint

A state must change only `color`, `background-color`, `border-color`, `box-shadow`, `transform` and `opacity` (and a link's underline), over `--state-duration` with `--state-ease`, nothing that triggers layout, and under `prefers-reduced-motion` the transforms are `none` and every transition ends at once.

- status: implemented
- guard: test
- paths: `src/styles/_states.scss`, `tests/states.test.mjs`
- decision: [#45](https://github.com/martonpaulo/martonpaulo.github.io/issues/45)

## UI-13: One light scheme

The page must be light, `--paper` with `--mint` for the openings and `--green-deep` for the end of the page, the same whatever scheme the visitor's system has, because each project brings two colors of its own and they read on one ground.

- status: implemented
- guard: review
- paths: `src/styles/tokens.scss`
- decision: [#124](https://github.com/martonpaulo/martonpaulo.github.io/issues/124)

## UI-15: No bracket and no middle dot in a label

A label must be plain words in sentence case, with no bracket `[ ]` around it, and several items in one label are separated by a comma (`LABEL_SEPARATOR` in `src/lib/copy.ts`), never by a middle dot.

- status: implemented
- guard: test
- paths: `src/lib/copy.ts`, `tests/labels.test.mjs`
- decision: [#61](https://github.com/martonpaulo/martonpaulo.github.io/issues/61)

## UI-19: One pair of typefaces

Exactly two families must load, both free and from the site's own origin: Funnel Display for names, headings and figures, with tight tracking, and Funnel Sans for everything else; the mark is three stacked layers of full stack work with a spark landing on top, its geometry written once in `public/favicon.svg` and read by every other surface through `src/lib/mark.ts`, and the favicon, `favicon.ico` (16, 32 and 48 px, rendered by `node scripts/favicon.mjs`) and the touch icon (180 px, opaque, square-cornered) show it on its own tile, so it reads on a white, black or colored tab bar ([#110](https://github.com/martonpaulo/martonpaulo.github.io/issues/110)).

- status: implemented
- guard: test
- paths: `astro.config.ts`, `src/lib/fonts.ts`, `src/lib/mark.ts`, `public/favicon.svg`, `public/favicon.ico`, `src/components/Mark.*`, `tests/design.test.mjs`, `tests/mark.test.mjs`
- decision: [#124](https://github.com/martonpaulo/martonpaulo.github.io/issues/124)

## UI-20: A header in the page

The header must be his name and four places, Projects, AI, Experience and Contact, in the flow of the page and never over it, whole at 320 px and with no menu to open, because there is nothing to hide in it.

- status: implemented
- guard: lint
- paths: `src/components/Nav.astro`, `src/lib/navigation.ts`, `scripts/engines-check.mjs`
- decision: [#124](https://github.com/martonpaulo/martonpaulo.github.io/issues/124)

## UI-21: Earlier work rows are quieter

A row of Earlier work must be quieter than the current projects: the name in `--text-muted` and the icon faded to `--retired-opacity`, with full color back while the row is pointed at or holds focus, with its platforms and the years it was worked on, linking to its frozen build in the archive ([#42](https://github.com/martonpaulo/martonpaulo.github.io/issues/42)), and an entry that is no product of `db/projects.json` shows its initial on one plain tile ([#98](https://github.com/martonpaulo/martonpaulo.github.io/issues/98)).

- status: implemented
- guard: review
- paths: `src/components/EarlierRow.*`, `src/styles/tokens.scss`
- decision: [#43](https://github.com/martonpaulo/martonpaulo.github.io/issues/43)

## UI-23: Copy in the first person, plain and short

Copy must be in the first person and in American English, plain and short: the home page opens with who he is and asks the visitor what they need, a heading says what its section proves, no heading ends in a full stop, and no adjective speaks about passion, since the projects carry that.

- status: implemented
- guard: review
- paths: `db/copy.json`, `db/person.json`, `db/projects.json`, `db/demos.json`
- decision: [#124](https://github.com/martonpaulo/martonpaulo.github.io/issues/124)

## UI-24: What is deliberately absent

The site must have no preloaders, entrance animations on scroll, gradient blobs, glass cards, tech-icon walls, carousels, custom cursors, theme toggle, hamburger menu or drawing presented as the real product: each of these signifies a template, and a template signifies that the owner did not decide.

- status: implemented
- guard: review
- paths: `src/**`
- decision: [#124](https://github.com/martonpaulo/martonpaulo.github.io/issues/124)

## UI-25: Text fills its column

A text must fill the column the layout gives it, with no width of its own, since the grid and the type size set the length of a line; `pnpm text-width-check` fails on any cap (owner, 2026-12-17, replacing the reading measure of [#89](https://github.com/martonpaulo/martonpaulo.github.io/issues/89)).

- status: implemented
- guard: test
- paths: `src/**`, `scripts/text_width_check.py`, `tests/measure.test.mjs`
- decision: [#124](https://github.com/martonpaulo/martonpaulo.github.io/issues/124)

## UI-26: One left edge

Every title, paragraph, list and table must start at the one left edge of the page, the gutter, with nothing centered but a button's label and the drawing of a small version, and every page reserves the scrollbar's room, so nothing moves sideways between a short page and a long one ([#43](https://github.com/martonpaulo/martonpaulo.github.io/issues/43)).

- status: implemented
- guard: test
- paths: `src/styles/**`, `src/components/**`, `tests/alignment.test.mjs`, `scripts/layout-check.mjs`
- decision: [#124](https://github.com/martonpaulo/martonpaulo.github.io/issues/124)

## UI-27: A project brings two colors

Each project must bring its own two colors in `db/projects.json`, a deep one and a pale one taken from the product, set as `--deep` and `--pale` by `projectColors()`, and its picture, its page and its section of the home page stand on them, every text on both at 4.5:1 or more.

- status: implemented
- guard: test
- paths: `db/projects.json`, `src/lib/projects.ts`, `src/styles/utilities.scss`, `tests/contrast.test.mjs`
- decision: [#124](https://github.com/martonpaulo/martonpaulo.github.io/issues/124)

## UI-28: Every page loads whole and fast

Every page must keep Lighthouse at 100 in performance, accessibility, best practices and SEO, and nothing on it moves while it loads: a picture and a small version keep their room before they arrive, which `pnpm layout-check` measures with every picture and script held back.

- status: implemented
- guard: review
- paths: `src/**`
- decision: [#124](https://github.com/martonpaulo/martonpaulo.github.io/issues/124)
