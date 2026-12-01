# UI and UX audit proposals, 2026-12-01

An interface audit of martonpaulo.com at depth high. It changes no code and opens no issue: each
finding below is a proposed issue for the owner to accept, change or drop. Proposals 1 and 2 are
the owner's own requests, with the evidence the audit found for them.

## Contents

- [Scope and coverage](#scope-and-coverage)
- [Proposed issues](#proposed-issues)
- [Considered and rejected](#considered-and-rejected)
- [Verification](#verification)
- [Verdict](#verdict)

## Scope and coverage

- **Pages:** home `/`, Projects `/projects/` and its tabs (`/projects/productivity/`,
  `/projects/design/`, `/projects/learning/`, `/projects/earlier/`), About `/about/`, the three
  project pages the site hosts (`/workbench/`, `/panoram/`, `/dele-diario/`), the 404 page, and the
  Contact section, which is an in-page section (`#contact`) present on every page. The other
  project addresses redirect to each project's own site and are outside this audit.
- **Brief:** a hiring manager or team lead decides in a few minutes whether to contact Marton; every
  claim points to work they can check. The intended feel is «a well-lit workshop at night», one
  dark blue-green scheme (rule: UI-13).
- **Rendered source:** the live host was not reachable from the audit session (the network proxy
  refused it). The site was built locally from `main` with `pnpm build` and served from `dist/`.
- **Not covered:** WebKit and Firefox (only Chromium ran), screen reader output, and the two web
  fonts, Gabarito and Figtree, which load from Google Fonts and were blocked in the session; line
  breaks on the live site can differ from the captures.

## Proposed issues

Ranked with the owner's two requests first, then by severity and reach.

### 1. Show the two Supernote kinds of Ink Tools as one «Supernote» kind

- **Severity:** MEDIUM. **Confidence:** Confirmed. Owner request.
- **Page and element:** Projects list, the Ink Tools row's kind list (`ul.project-row__meta`);
  the same kinds also form the eyebrow of the Ink Tools card on the home page
  (`.project-card__kind`).
- **Evidence:** at 1440 px the Ink Tools row lists «Supernote plugin», «Supernote app», «macOS app»,
  «Command-line tool», «234 downloads» and «2026», one per line; the column runs from 705 to 810 px,
  taller than the name and tagline beside it. On the home card the eyebrow reads «SUPERNOTE PLUGIN,
  SUPERNOTE APP, MACOS APP, COMMAND-LINE TOOL» on two lines at 1440 px and three at 375 px. The
  kinds come from `db/projects.json:397`, written by `scripts/kinds.mjs` from Ink Tools'
  `docs/tools.json`, whose `SITE_KIND` maps `plugin` and `app` to `supernote-plugin` and
  `supernote-app`; the labels are in `db/copy.json:109`, and the list in `src/lib/kinds.ts`.
- **Proposed fix:** replace the two kinds with one `supernote` kind labelled «Supernote»: map both
  tool kinds to it in `SITE_KIND`, update `projectKinds`, the schema and the copy, rewrite the kinds
  with `node scripts/kinds.mjs`, and update PRJ-9's kind list. The old `/projects/kind/` addresses
  already redirect to `/projects/`, so add the new one to the same redirect list.
- **Size:** S. **Who:** cloud.

### 2. Show the GitHub stars and download counts beside the project title

- **Severity:** MEDIUM. **Confidence:** Confirmed. Owner request.
- **Page and element:** Projects list, every row with figures, `ul.project-row__meta`
  (`src/components/ProjectRow.astro`, `src/components/ProjectRow.scss`, `src/lib/figures.ts`).
- **Evidence:** at 1440 px the WindowHop row's right column stacks «macOS app» (847 to 864 px),
  «★ 29» (864 to 880 px), «442 downloads» (880 to 897 px) and «2026» (901 to 918 px), right-aligned
  at x 1216, while the title sits on the left at x 288. Ink Tools shows «234 downloads» the same way
  under its four kinds. At 375 px the figures fall under the tagline, between the kinds and the
  year. The visible star figure has no unit word: «★ 29»; «29 stars on GitHub» is only in a
  visually hidden span (`db/copy.json:30`).
- **Proposed fix:** render the figures in the title line, after the name and its arrow, for example
  «WindowHop ↗ · 29 stars · 442 downloads», and keep the right column for kinds and year; update
  PRJ-8 to say where a row shows its figures.
- **Size:** S. **Who:** cloud.

### 3. Keep every Projects tab visible on phones, the current one included

- **Severity:** MEDIUM. **Confidence:** Confirmed.
- **Page and element:** Projects and its tabs, the tab row `.work-filters .actions`
  (`src/components/WorkFilters.scss`).
- **Evidence:** below the tablet breakpoint the row is one line that scrolls sideways (a choice
  from [#43](https://github.com/martonpaulo/martonpaulo.github.io/issues/43)). At 375 px its content
  is 572 px wide in a 328 px box: «Design» is cut at the edge, and «Learning» (right edge 448.5 px)
  and «Earlier work» (right edge 584 px) are off screen, with no cue besides the cut chip. On
  `/projects/earlier/` the current tab, «Earlier work», is at x 474 to 584 with `scrollLeft` 0, so
  the reader sees no selected tab at all. Same at 320 px and in both color schemes.
- **Proposed fix:** let the row wrap onto two centred lines on phones, as it already does from the
  tablet width; the row keeps one height on every tab, because every tab shows the same chips.
- **Size:** XS. **Who:** cloud, once the owner accepts changing the phone layout chosen in
  [#43](https://github.com/martonpaulo/martonpaulo.github.io/issues/43).

### 4. Left-align long body paragraphs on About and the project pages

- **Severity:** LOW. **Confidence:** Judgment call.
- **Page and element:** About, the body paragraphs after the summary and the «Off the keyboard»
  section; `/workbench/`, `/panoram/` and `/dele-diario/`, the body paragraph
  (`.stack-center` and `.centered-text` in `src/styles/utilities.scss`).
- **Evidence:** at 1440 px the About body runs three paragraphs of 3 to 5 centred lines about
  1016 px wide; each line starts at a different x, so the eye hunts for the next line. At 375 px
  the Workbench body is 9 centred lines. Both color schemes render the one dark scheme.
- **Proposed fix:** keep the title and the hero summary centred, and left-align any paragraph
  longer than two lines.
- **Size:** S. **Who:** owner (a design decision), then cloud.

### 5. Shorten the Get in touch text and drop «these projects» where none are shown

- **Severity:** LOW. **Confidence:** Confirmed.
- **Page and element:** the Contact section on every page, `db/copy.json:64`.
- **Evidence:** current text: «Email me about a full stack or AI role, or about one of these
  projects. I work with teams in Latin America and Spain. Email is the fastest way to reach me. My
  work history is on LinkedIn, and my public code is on GitHub.» It says «email» twice, and «these
  projects» on About, the 404 page and the project pages, where no project list is shown.
- **Proposed fix:** «Email me about a full stack or AI role, or about one of my projects. I work
  with teams in Latin America and Spain. My work history is on LinkedIn, and my public code is on
  GitHub.»
- **Size:** XS. **Who:** cloud.

### 6. Keep «e-ink» on one line

- **Severity:** LOW. **Confidence:** Likely (the web fonts did not load in the audit session).
- **Page and element:** home, Ink Tools card tagline; Projects, Ink Tools row tagline at 375 px;
  text from `db/projects.json:381`.
- **Evidence:** «Unofficial plugins and Mac tools for Supernote e-» ends one line and «ink tablets.»
  starts the next on the home card at 1440 px and 375 px, and in the Projects row at 375 px.
- **Proposed fix:** write the word with a non-breaking hyphen (U+2011), or wrap it in a
  `white-space: nowrap` span.
- **Size:** XS. **Who:** cloud.

### 7. Give the 404 page one primary action per view

- **Severity:** LOW. **Confidence:** Likely.
- **Page and element:** 404, the «Home» button and the «Email» button of the Contact section below.
- **Evidence:** both buttons use the filled primary style, and the page also offers «Get in touch»
  as a secondary button that leads to the same section. At 375 px they sit about 700 px apart; on a
  taller desktop window both are on screen together (not measured). Interface standard rule 14 asks
  for one primary action per view.
- **Proposed fix:** remove the «Get in touch» button from the 404 message, since the Contact section
  follows, and make «Email» secondary on the 404 page only, or accept the two and record why.
- **Size:** XS. **Who:** cloud.

## Considered and rejected

- **No light scheme:** a single dark scheme is a recorded rule (UI-13); the light color scheme
  renders the same page, as intended.
- **Highlighted phrases in the home summary:** two `<mark>` phrases; a deliberate emphasis of the
  checkable claims, not a defect.
- **Home card artwork wider than the viewport at 768 px:** the card clips it; the page does not
  scroll sideways.
- **Row title and tagline boxes overlapping at 375 px:** the line boxes intersect, but nothing
  collides on the capture.
- **Focus visibility:** Tab through nav, tabs and rows showed a 3 px white outline, visible on the
  capture.
- **Low contrast on the current «Earlier work» chip:** a false positive of the audit script, which
  could not read the `color()` value; the pair is about 4.6:1.

## Verification

- Chromium (Playwright) at 320, 375, 768, 1024 and 1440 px, DPR 1, color schemes light and dark;
  the audit skill's geometry snippet on every width; full-page captures at 375 and 1440 px.
- Keyboard: Tab order and focus capture on Projects.
- Source read: `docs/product.md`, `docs/design-system.md`, `docs/rules/interface.md`,
  `docs/rules/projects.md`, `src/components/ProjectRow.astro`, `src/components/WorkFilters.scss`,
  `scripts/kinds.mjs`, `db/copy.json`, `db/projects.json`.
- Not verified: the live host, the web fonts, WebKit and Firefox, a screen reader.

## Verdict

Needs changes: three MEDIUM findings (two of them the owner's requests) and four LOW, no HIGH.
