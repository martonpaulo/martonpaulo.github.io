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
- [UI-6: Motion has two jobs](#ui-6-motion-has-two-jobs)
- [UI-7: One system of interaction states](#ui-7-one-system-of-interaction-states)
- [UI-8: Only images grow](#ui-8-only-images-grow)
- [UI-9: One focus ring](#ui-9-one-focus-ring)
- [UI-10: Current wins](#ui-10-current-wins)
- [UI-11: Disabled controls](#ui-11-disabled-controls)
- [UI-12: A state changes only paint](#ui-12-a-state-changes-only-paint)
- [UI-13: One dark scheme](#ui-13-one-dark-scheme)
- [UI-14: One aqua accent](#ui-14-one-aqua-accent)
- [UI-15: No bracket around a label](#ui-15-no-bracket-around-a-label)
- [UI-16: A still light](#ui-16-a-still-light)
- [UI-17: Tiles shaped like App Store stories](#ui-17-tiles-shaped-like-app-store-stories)
- [UI-18: Real screenshots, anchored to the edge](#ui-18-real-screenshots-anchored-to-the-edge)
- [UI-19: Two voices](#ui-19-two-voices)
- [UI-20: A floating pill for navigation](#ui-20-a-floating-pill-for-navigation)
- [UI-21: Earlier work rows are quieter](#ui-21-earlier-work-rows-are-quieter)
- [UI-22: The tab row is three groups and never moves](#ui-22-the-tab-row-is-three-groups-and-never-moves)
- [UI-23: Copy in the first person, plain and short](#ui-23-copy-in-the-first-person-plain-and-short)
- [UI-24: What is deliberately absent](#ui-24-what-is-deliberately-absent)
- [UI-25: Checks every change passes](#ui-25-checks-every-change-passes)
- [UI-26: Body paragraphs start at one edge](#ui-26-body-paragraphs-start-at-one-edge)

## UI-1: Accessibility is part of the markup

Accessibility must be part of the markup, not a pass afterwards: landmarks and a skip link in the layout, `aria-current` on the active navigation and filter, one link per card named by the project name, followed by the words that it opens the project's own site when it does, decorative images with empty `alt`, headings in order with hidden ones where a section has no visible title, one `h1` per page, every interactive element at least `--touch-target` (2.75 rem, 44 px) tall and usable without a pointer, a visible focus ring in `--focus`, and every animation off under `prefers-reduced-motion`; a whole-card link is named by `aria-labelledby` pointing at its own heading, so the name is the visible one and the copy is not duplicated.

- status: implemented
- guard: review
- paths: `src/layouts/**`, `src/components/**`, `src/pages/**`
- decision: [#77](https://github.com/martonpaulo/martonpaulo.github.io/issues/77)

## UI-2: Responsive by measure, not by device

Layout must respond by measure, not by device: fluid type through `clamp()`, one card column on phones, two from `tablet` and three on `ultrawide`, three being the ceiling because a wider row turns a shelf of objects into a table of rows, and the container widens on ultrawide instead of stretching the cards; the breakpoints are `tablet` at 48 rem, `desktop` at 64 rem and `ultrawide` at 112 rem.

- status: implemented
- guard: review
- paths: `src/styles/_breakpoints.scss`, `src/styles/tokens.scss`, `src/components/**`
- decision: [#77](https://github.com/martonpaulo/martonpaulo.github.io/issues/77)

## UI-3: A visual change follows the design intent

A visual change must be explainable in the terms of `docs/design-system.md`, which says what the site is meant to signify and why each token exists, or it does not belong; the visual reference is seanhalpin.xyz, the owner's taste is minimal, personal and never template-like, and the result is never to be mistaken for the reference.

- status: implemented
- guard: review
- paths: `docs/design-system.md`, `src/styles/**`, `src/components/**`
- decision: [#77](https://github.com/martonpaulo/martonpaulo.github.io/issues/77)

## UI-4: The muted inks are the contrast floors

`--text-muted` is the lightest text allowed on `--bg`, and `--tile-ink-muted` on a tile, so a lighter one must not be added before its contrast is checked: text keeps at least 4.5:1, and large text and controls at least 3:1, on the room and on every tile.

- status: implemented
- guard: test
- paths: `src/styles/tokens.scss`, `tests/contrast.test.mjs`, `tests/states.test.mjs`
- decision: [#77](https://github.com/martonpaulo/martonpaulo.github.io/issues/77)

## UI-5: A visual change is looked at before it is committed

After a visual change, the affected page must be looked at in the dev server in light and dark schemes and at a narrow width before committing, and in one browser of each engine family (Chromium, Gecko, WebKit); the one browser automation in the gate is `pnpm layout-check` (`scripts/layout-check.mjs`), which renders the build in the installed Chrome through `playwright-core` and fails when the content's left edge or the Projects tab row moves between pages.

- status: implemented
- guard: lint
- paths: `scripts/layout-check.mjs`, `scripts/engines-check.mjs`, `src/styles/**`
- decision: [#43](https://github.com/martonpaulo/martonpaulo.github.io/issues/43)

## UI-6: Motion has two jobs

Motion must have one of two jobs: arrival, where the hero and the card grid rise into place on load, each child a beat after the last (`.enter`), without fading in, so the content is there from the first paint; and response, where a card's shadow deepens under the pointer and it presses to 98.5% on click, and a row's icon grows by two and a half percent, while every other control answers in colour and never moves; every curve is a long ease-out under a second, never a bounce, nothing animates on scroll, pages change through the browser's own cross-document view transition with the background painted the same on both pages, so a page change never flashes, browsers without it (Firefox today) change pages with a plain load, and under `prefers-reduced-motion` everything that moves stops while the arrival keeps a short fade of opacity alone, because a fade is not motion and a hard cut between pages reads as a flash; a machine with "Reduce motion" on sees no movement by design, so that setting is checked before judging motion.

- status: implemented
- guard: review
- paths: `src/styles/motion.scss`
- decision: [#77](https://github.com/martonpaulo/martonpaulo.github.io/issues/77)

## UI-7: One system of interaction states

Every control must take its look from one system ([#45](https://github.com/martonpaulo/martonpaulo.github.io/issues/45)): each look is a `--state-*` or `--focus-*` token in `src/styles/tokens.scss`, each family's state rules are one mixin in `src/styles/_states.scss`, which every component includes, so a component never writes a hover, press or current rule of its own, and the family table in `docs/design-system.md` says which family takes which tokens; `tests/states.test.mjs` fails on a state rule outside the tokens, and on a current, hover-fill or hover-ink rule outside `_states.scss`, and `pnpm state-check` sorts every control of every page into a family (a control no family takes, or a current one whose family has no current state, fails), then renders each look of each family, and every current control on every page, in each state and combination, in both colour-scheme emulations, failing when a hover does not show, keyboard focus draws no ring, a current control changes its fill, border or ink under hover, focus or press, or a label falls under its contrast (4.5:1 for text, 3:1 for an icon) measured against the pixels behind it; hover is never the only cue, since the underline, the fill and `aria-current` say it too.

- status: implemented
- guard: test
- paths: `src/styles/_states.scss`, `src/styles/tokens.scss`, `tests/states.test.mjs`, `scripts/state-check.mjs`
- decision: [#52](https://github.com/martonpaulo/martonpaulo.github.io/issues/52)

## UI-8: Only images grow

Only an image link may grow, by `--grow`: a card deepens its shadow and does not grow ([#51](https://github.com/martonpaulo/martonpaulo.github.io/issues/51)), both press back by `--press`, buttons, pills, tabs, navigation and text links never move, as hover changes their colour and a press darkens them in place, primary and secondary buttons share one hover, the `button` mixin, where their own fill lightens and `--state-button-shadow` appears with no ring ([#58](https://github.com/martonpaulo/martonpaulo.github.io/issues/58)), and the mark's shadow steps one hairline (`--state-nudge`), its one gesture.

- status: implemented
- guard: test
- paths: `src/styles/_states.scss`, `tests/states.test.mjs`
- decision: [#51](https://github.com/martonpaulo/martonpaulo.github.io/issues/51)

## UI-9: One focus ring

Every control on every background must show one focus ring, `--focus-ring` (three hairlines of `--focus`, white, never the accent) at `--focus-ring-offset`, which keeps well over 3:1 on the dark page and is never removed without a replacement.

- status: implemented
- guard: lint
- paths: `src/styles/_states.scss`, `src/styles/tokens.scss`, `scripts/state-check.mjs`
- decision: [#45](https://github.com/martonpaulo/martonpaulo.github.io/issues/45)

## UI-10: Current wins

The page or tab in view carries `aria-current` and the accent fill, which no hover uses, and current must win over hover, focus and press: the hover and press rules match only a control that is neither current nor disabled, so no rule order can repaint a current one, and pointing at, focusing or pressing a current pill only adds `--state-hover-ring`, its fill and ink staying and a press showing no shade, since the visitor is already on that page.

- status: implemented
- guard: test
- paths: `src/styles/_states.scss`, `tests/states.test.mjs`, `scripts/state-check.mjs`
- decision: [#52](https://github.com/martonpaulo/martonpaulo.github.io/issues/52)

## UI-11: Disabled controls

A disabled control, `:disabled` or `aria-disabled="true"`, must be faded to `--state-disabled-opacity`, show `cursor: not-allowed`, stay announced, and be skipped by every hover rule; the site has no disabled control today, and the rule is there for the first one.

- status: target
- guard: review
- paths: `src/styles/_states.scss`
- decision: [#45](https://github.com/martonpaulo/martonpaulo.github.io/issues/45)

## UI-12: A state changes only paint

A state must change only `color`, `background-color`, `border-color`, `box-shadow`, `transform` and `opacity` (and a link's underline), over `--state-duration` with `--state-ease`, nothing that triggers layout, and under `prefers-reduced-motion` the transforms are `none` and every transition ends at once.

- status: implemented
- guard: test
- paths: `src/styles/_states.scss`, `tests/states.test.mjs`
- decision: [#45](https://github.com/martonpaulo/martonpaulo.github.io/issues/45)

## UI-13: One dark scheme

The room, `#172630`, a dark with a clear blue-green undertone, must be the only scheme: the site does not switch to light, because the tiles are the light.

- status: implemented
- guard: review
- paths: `src/styles/tokens.scss`
- decision: [#77](https://github.com/martonpaulo/martonpaulo.github.io/issues/77)

## UI-14: One aqua accent

The accent, `#7fd0e6`, must be spent only on what can be acted on or what names a thing: links, the primary button, the mark, list bullets and small ornaments, while headings are a warm white (`--heading`), so hierarchy comes from size and weight rather than colour, and tiles keep their pastel surfaces.

- status: implemented
- guard: review
- paths: `src/styles/tokens.scss`, `src/components/**`
- decision: [#77](https://github.com/martonpaulo/martonpaulo.github.io/issues/77)

## UI-15: No bracket around a label

A bracket `[ ]` must never wrap a label, a title or a bullet, which the owner tried and which read as decoration, and the mark has none since the stack replaced it ([#110](https://github.com/martonpaulo/martonpaulo.github.io/issues/110)); a label is plain words, in uppercase but for the home eyebrow above the headline, which is sentence case ([#100](https://github.com/martonpaulo/martonpaulo.github.io/issues/100)), several items in one label are separated by a comma (`LABEL_SEPARATOR` in `src/lib/copy.ts`), never by a middle dot, and lists use a small accent dot.

- status: implemented
- guard: test
- paths: `src/lib/copy.ts`, `tests/labels.test.mjs`
- decision: [#61](https://github.com/martonpaulo/martonpaulo.github.io/issues/61)

## UI-16: A still light

The two blurred discs at the top of every page, one blue and one teal, must not move, as the owner tried a drifting light and preferred the room quiet, and each is a radial gradient, never a `filter: blur()`, which WebKit skips at an iPhone's pixel ratio ([#76](https://github.com/martonpaulo/martonpaulo.github.io/issues/76)); a fine monochrome grain at 3.5 % opacity lies over them, so an 8-bit panel shows no rings in their dark ramp ([#95](https://github.com/martonpaulo/martonpaulo.github.io/issues/95)).

- status: implemented
- guard: review
- paths: `src/styles/base.scss`, `src/styles/tokens.scss`
- decision: [#95](https://github.com/martonpaulo/martonpaulo.github.io/issues/95)

## UI-17: Tiles shaped like App Store stories

A card must follow Apple's "Today" card: a small caption, a bold title and one line at the top, the artwork filling the bottom, a large continuous corner and a faint resting shadow that deepens under the pointer, the card not growing; the cards of one row share one height and the artwork takes a row's extra height, so every picture starts the same distance under its text ([#64](https://github.com/martonpaulo/martonpaulo.github.io/issues/64)), a tile is painted with the gradient of its product's own social card, copied as CSS by `pnpm card-gradients`, never lightened or darkened to suit the text, which takes the ink that reads on it instead, the dark `--tile-ink` on a light card and the light `--tile-ink-light` on a dark one, each at AA or better, a project without a social card falls back to one of eight pastel tile colours on which the dark ink reads, and a project without a screenshot shows its app icon, so the tile does not pretend.

- status: implemented
- guard: test
- paths: `src/components/**`, `scripts/card-art/gradients.mjs`, `tests/contrast.test.mjs`
- decision: [#51](https://github.com/martonpaulo/martonpaulo.github.io/issues/51)

## UI-18: Real screenshots, anchored to the edge

Every featured image must be the product itself, captured from the live app at two or three times pixel density and cut to the art box's own 16:10 ratio, stored square-cornered, so the browser never crops or upscales it and the whole file width renders; the screenshot is inset on the left with its top-left corner rounded and runs flush to the card's right and bottom edges, where the card's own corner finishes it, the card clipping with `clip-path`, because `overflow: hidden` alone lets a transformed child poke past a radius, on a clipping surface inside the link rather than on it, because the same clip would otherwise erase the focus ring and the shadow the link paints outside its own shape; a panel with its own shape (WindowHop's switcher) is shown whole, an app with no interface to capture (a menu bar utility, a personal iPhone app) shows its icon, and nothing is a mock-up.

- status: implemented
- guard: review
- paths: `src/assets/projects/**`, `src/components/**`
- decision: [#77](https://github.com/martonpaulo/martonpaulo.github.io/issues/77)

## UI-19: Two voices

Exactly two font files must load, both free, from the site's own origin: Gabarito at 700 for headings and buttons, with tight tracking so a sentence reads as one shape, and Figtree at 400 for everything else, with no monospace; the mark is three stacked layers of full stack work (interface in the accent, service in `--tile-mint`, data in a muted slate) with a white spark landing on top, the home headline's idea, its geometry written once in `public/favicon.svg` and read by every other surface through `src/lib/mark.ts`: the navigation pill draws it without its tile, in the `--logo-*` tokens, and the favicon, `favicon.ico` (16, 32 and 48 px, rendered by `node scripts/favicon.mjs`) and the touch icon (180 px, opaque, square-cornered) show it on its own `--bg` tile, so it reads on a white, black or coloured tab bar and on Google's round icon ([#110](https://github.com/martonpaulo/martonpaulo.github.io/issues/110)).

- status: implemented
- guard: test
- paths: `src/lib/fonts.ts`, `src/lib/mark.ts`, `public/favicon.svg`, `public/favicon.ico`, `src/components/Mark.*`, `tests/design.test.mjs`, `tests/mark.test.mjs`
- decision: [#77](https://github.com/martonpaulo/martonpaulo.github.io/issues/77)

## UI-20: A floating pill for navigation

Navigation must be a floating pill of three destinations and the mark, translucent over the page and fixed at the top of the window, so it stays in place in every engine ([#76](https://github.com/martonpaulo/martonpaulo.github.io/issues/76)), and it never grows a menu, because there is nothing to hide in it.

- status: implemented
- guard: review
- paths: `src/components/**`, `src/lib/navigation.ts`
- decision: [#76](https://github.com/martonpaulo/martonpaulo.github.io/issues/76)

## UI-21: Earlier work rows are quieter

A row of Earlier work must be quieter than the current list, with no badge, since the grouping says it: the name in `--text-muted` and the icon faded to `--retired-opacity`, with full colour back while the row is pointed at or holds focus, each staying a link like any other row, with its icon (an entry that is no product of `db/projects.json` shows its initial on one plain tile, [#98](https://github.com/martonpaulo/martonpaulo.github.io/issues/98)), its kinds and the years it was worked on, linking to its frozen build in the archive ([#42](https://github.com/martonpaulo/martonpaulo.github.io/issues/42), replacing the badge of [#26](https://github.com/martonpaulo/martonpaulo.github.io/issues/26)).

- status: implemented
- guard: review
- paths: `src/components/**`, `src/styles/tokens.scss`
- decision: [#43](https://github.com/martonpaulo/martonpaulo.github.io/issues/43)

## UI-22: The tab row is three groups and never moves

The tab row must be three groups: Everything, the whole list, first in the display face, bold and without a fill, and a divider after it; then one chip per subject; then a divider and Earlier work, the current tab looking the same whichever it is; the row wraps onto centred lines at every width, so every tab stays in view on a phone ([#84](https://github.com/martonpaulo/martonpaulo.github.io/issues/84)); the tabs are filters of one page, so every tab shares one heading and subtitle above the row, and each tab's own sentence sits under the row in one cell that holds every tab's sentence invisibly, so neither the row nor the list moves between tabs at any width (`src/components/ProjectTabs.astro`, `pnpm layout-check`), and every page reserves the scrollbar's room, so nothing moves sideways between a short page and a long one ([#43](https://github.com/martonpaulo/martonpaulo.github.io/issues/43)).

- status: implemented
- guard: lint
- paths: `src/components/ProjectTabs.astro`, `scripts/layout-check.mjs`
- decision: [#54](https://github.com/martonpaulo/martonpaulo.github.io/issues/54)

## UI-23: Copy in the first person, plain and short

Copy must be in the first person, plain and short: the home page opens with the name and role as an eyebrow and one claim as the heading, section headings are nouns, not greetings, no heading ends in a full stop, and no adjective speaks about passion, since the projects carry that.

- status: implemented
- guard: review
- paths: `db/copy.json`, `db/person.json`
- decision: [#77](https://github.com/martonpaulo/martonpaulo.github.io/issues/77)

## UI-24: What is deliberately absent

The site must have no preloaders, entrance animations on scroll, gradient blobs, glass cards, tech-icon walls, stat counters, testimonials, custom cursors, theme toggle or hamburger menu: each of these signifies a template, and a template signifies that the owner did not decide.

- status: implemented
- guard: review
- paths: `src/**`
- decision: [#77](https://github.com/martonpaulo/martonpaulo.github.io/issues/77)

## UI-25: Checks every change passes

Every change must pass these checks, drawn from WCAG 2.2, Apple's Human Interface Guidelines and the usual practice of restraint, and verified with Lighthouse on every page before a push: layout blocks fill their column, running text (a paragraph or list longer than two lines, such as About, a project's description, the home «Lately» list and the Contact text) takes the one reading measure `--width-prose` of 38 rem, the block centred in its column ([#89](https://github.com/martonpaulo/martonpaulo.github.io/issues/89)), and only the subtitle under a page title (`.hero-summary`) takes `--width-subtitle` ([#44](https://github.com/martonpaulo/martonpaulo.github.io/issues/44)); no other text takes a width of its own; landmarks and a skip link are on every page; there is no layout shift, as every image has intrinsic dimensions and the fonts preload; and the page keeps Lighthouse at 100 in performance, accessibility, best practices and SEO.

- status: implemented
- guard: review
- paths: `src/**`
- decision: [#89](https://github.com/martonpaulo/martonpaulo.github.io/issues/89)

## UI-26: Body paragraphs start at one edge

A body paragraph, such as About's biography and interests or a project page's description, must be left-aligned so every line starts at one edge, while titles, hero summaries, section headings and the Contact section stay centred ([#85](https://github.com/martonpaulo/martonpaulo.github.io/issues/85)).

- status: implemented
- guard: test
- paths: `src/pages/about.astro`, `src/pages/*slug*.astro`
- decision: [#85](https://github.com/martonpaulo/martonpaulo.github.io/issues/85)
