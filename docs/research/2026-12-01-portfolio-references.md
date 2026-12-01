# Portfolio references: baseline, Mobbin, sixteen portfolios and proposals

Date: 2026-12-01. Status: complete. The baseline was measured at commit `21fb3cf` in a cloud
session; Mobbin, the portfolio survey, the live checks and the proposals were done on the owner's
Mac the same evening, against `main` at `2ad2406`.

## Contents

- [Question](#question)
- [How this was done](#how-this-was-done)
- [Baseline measurements](#baseline-measurements)
- [Browser features the site uses](#browser-features-the-site-uses)
- [Finding: a build without network ships no webfonts](#finding-a-build-without-network-ships-no-webfonts)
- [Finding: a printed or saved PDF page is almost blank](#finding-a-printed-or-saved-pdf-page-is-almost-blank)
- [What mobbin.com offers and what transfers](#what-mobbincom-offers-and-what-transfers)
- [Portfolio survey](#portfolio-survey)
- [Proposals](#proposals)
- [Not proposed, and why](#not-proposed-and-why)
- [Sources](#sources)

## Question

Which elements and patterns from [mobbin.com](https://mobbin.com/) and from personal portfolios
found in curated galleries would make sense on [martonpaulo.com](https://martonpaulo.com), for a
recruiter hiring a Senior Full Stack Engineer and AI Developer? Every proposal must reuse the design
system (`docs/design-system.md`, `docs/rules/`), state its cost in KB and its effect on LCP and CLS,
and work in Chromium, WebKit and Firefox, current and two previous major versions, with a
no-JavaScript fallback.

Out of scope, because they are done or proposed elsewhere: everything closed today in
[#80](https://github.com/martonpaulo/martonpaulo.github.io/issues/80) to
[#100](https://github.com/martonpaulo/martonpaulo.github.io/issues/100), the open
[#81](https://github.com/martonpaulo/martonpaulo.github.io/issues/81),
[#87](https://github.com/martonpaulo/martonpaulo.github.io/issues/87) and
[#89](https://github.com/martonpaulo/martonpaulo.github.io/issues/89), and proposals P1 to P11 of
the recruiter research on branch `research/recruiters-search-agents-2026-12-01` (search consoles,
profile links, LinkedIn, remote-work facts in Contact, full stack proof in the hero, a dated work
history, stack words in the description, the new-tab note, the Person node, the crawler policy,
IndexNow). The reference sites already studied (Brittany Chiang, Lee Robinson, Paco Coursey, Rauno
Freiberg, Emil Kowalski, Josh Comeau, Maggie Appleton, Sean Halpin) are not cited.

## How this was done

The first, cloud run of this note had no web access: its proxy refused every site but the search
engine, so it measured only the local build. This run used the Mac's network.

- **Galleries read:** [personalsit.es](https://personalsit.es/) (1,194 sites with tags, read as
  HTML), [iOS Dev Directory](https://iosdevdirectory.com/) (a community list of Apple developers'
  sites), [developer-portfolios](https://github.com/emmabostian/developer-portfolios) (a list of
  about 2,100 developer portfolios, each with a role label),
  [Minimal Gallery](https://minimal.gallery/tag/portfolio/),
  [Siteinspire](https://www.siteinspire.com/websites?categories=portfolio),
  [Awwwards](https://www.awwwards.com/websites/portfolio/) and Godly, which now redirects to
  [recent.design](https://recent.design/). The last four list designers, studios and WebGL showcases;
  none of their entries fit the brief, so the sixteen sites kept come from the first three.
  Bestfolios returned a 3 KB script shell and Lapa Ninja refused the request (403); neither was read.
- **Selection:** sites tagged developer, design engineer or Apple developer, then people who build
  developer tools or work with coding agents, and people in Europe or Latin America. A region is
  given only where the site itself states it.
- **Capture:** Playwright 1.63 with headless Chromium 153, cold cache, no throttling, on
  2026-12-01 between 22:05 and 22:20 CET. Desktop 1440 × 900 px; phone 390 × 844 px at 2× with an
  iPhone user agent. Each page was loaded four times: desktop, phone, desktop with
  `prefers-color-scheme: dark` (to see whether the page follows the system), and with JavaScript
  off (to count the characters of text still shown).
- **Page weight:** the sum of transferred bytes (`encodedDataLength` from the DevTools protocol) on
  first load, until the network was idle plus 2 s, without scrolling. Images that load lazily below
  the fold are therefore not counted. Weights are in KB of 1,024 bytes.
- **Not measured:** LCP and CLS of the references under throttling. The unthrottled LCP values were
  recorded but are not comparable with the Lighthouse baseline below, so they are left out.
  Screen reader behaviour and motion under `prefers-reduced-motion` were not checked.

## Baseline measurements

Method of the cloud run, at `21fb3cf`:

1. `pnpm install --frozen-lockfile && pnpm build` at `21fb3cf`.
2. The two production webfonts (`/design/fonts/*.woff2`, the same files the build publishes) were
   injected into a copy of `dist/` as `@font-face` with `font-display: swap` and a preload, because
   that container's build could not fetch them.
3. `dist/` served by a local Node server with gzip, as GitHub Pages compresses text.
4. Lighthouse 12.8.2, headless Chromium 158, default simulated throttling: `mobile` (Moto G
   Power, slow 4G) and `--preset=desktop`. Three runs per page and form factor; the table gives the
   median.

All 42 runs scored 100 in Performance, with one 99 (Workbench, mobile). Accessibility and Best
practices scored 100 on every page. SEO scored 100 except Earlier work (66), which is `noindex` on
purpose (rule: PRJ-16).

| Page                      | Form    | FCP ms | LCP ms | CLS | TBT ms | Weight KB | Requests | Weight by type (KB)              |
| :------------------------ | :------ | -----: | -----: | --: | -----: | --------: | -------: | :------------------------------- |
| `/`                       | mobile  |    613 |   1202 |   0 |     66 |     116.1 |       10 | image 76.4, font 31.0, HTML 8.1  |
| `/`                       | desktop |    173 |    281 |   0 |      0 |     116.1 |       10 | image 76.4, font 31.0, HTML 8.1  |
| `/about/`                 | mobile  |    609 |   1051 |   0 |      0 |      39.2 |        4 | font 31.0, HTML 7.7              |
| `/about/`                 | desktop |    171 |    241 |   0 |      0 |      39.2 |        4 | font 31.0, HTML 7.7              |
| `/projects/`              | mobile  |    615 |   1202 |   0 |      0 |      64.2 |       18 | font 31.0, image 24.1, HTML 8.6  |
| `/projects/`              | desktop |    179 |    262 |   0 |      0 |      53.3 |       18 | font 31.0, image 13.1, HTML 8.6  |
| `/projects/productivity/` | mobile  |    610 |   1201 |   0 |     85 |      54.2 |       12 | font 31.0, image 14.8, HTML 7.9  |
| `/projects/productivity/` | desktop |    174 |    261 |   0 |      0 |      47.4 |       12 | font 31.0, image 7.9, HTML 7.9   |
| `/projects/earlier/`      | mobile  |    617 |   1202 |   0 |     31 |      66.4 |       20 | font 31.0, image 24.9, HTML 10.0 |
| `/projects/earlier/`      | desktop |    185 |    260 |   0 |      0 |      64.2 |       32 | font 31.0, image 22.6, HTML 10.0 |
| `/workbench/`             | mobile  |    610 |   1050 |   0 |      0 |      38.1 |        4 | font 31.0, HTML 6.6              |
| `/workbench/`             | desktop |    170 |    241 |   0 |      0 |      38.1 |        4 | font 31.0, HTML 6.6              |
| `/panoram/`               | mobile  |    612 |   1051 |   0 |      0 |      38.1 |        4 | font 31.0, HTML 6.6              |
| `/panoram/`               | desktop |    168 |    241 |   0 |      0 |      38.1 |        4 | font 31.0, HTML 6.6              |

Every page also loads `favicon.svg` (0.6 KB). No page loads JavaScript: the only `<script>` is the
JSON-LD block.

What the numbers say:

- At `21fb3cf` the LCP element was text on every page (the home intro paragraph on a phone, the
  page subtitle elsewhere), never an image.
- The two webfonts (Gabarito 700, 19.5 KB; Figtree 400, 11.1 KB) are the whole weight of a project
  page beyond its HTML. The same pages measured without them had a mobile LCP of 750 to 977 ms
  instead of 1050 to 1202 ms, so the fonts cost about 300 to 450 ms of simulated mobile LCP. This is
  the one cost that any proposal adding a font weight would grow.
- CLS is 0 on every page, fonts included.
- The home page is the heaviest (116 KB), 66 % of it the six tile screenshots.

Live check of `https://martonpaulo.com` at `2ad2406`, with the survey's method (no throttling):

| Page          | Desktop KB | Phone KB | Requests | JS KB | CLS | Text without JS (characters) |
| :------------ | ---------: | -------: | -------: | ----: | --: | ---------------------------: |
| `/`           |      116.2 |    152.1 |       10 |     0 |   0 |                        2,168 |
| `/about/`     |       39.3 |     39.4 |        4 |     0 |   0 |                        3,669 |
| `/projects/`  |       53.6 |     64.7 |       18 |     0 |   0 |                        2,848 |
| `/workbench/` |       43.4 |     44.3 |        6 |     0 |   0 |                        1,119 |

The live fonts load (30.9 KB). Since
[#91](https://github.com/martonpaulo/martonpaulo.github.io/issues/91) a project page shows its
tile art; on `/workbench/` the LCP element is now that 5 KB icon (`loading="eager"`, no
`fetchpriority`), not text. Three reloads gave an unthrottled LCP of 224 to 516 ms.

Caveats: the Lighthouse numbers come from a local server, not GitHub Pages and its CDN; the fonts
were injected by hand, without Astro's metric-matched fallback faces. Firefox and WebKit were not
run in either session, so `pnpm engines-check` was not run.

Baseline screenshots (Chromium, local build with fonts):

![Home page at 1440 by 900](portfolio-references-2026-12-01/baseline-home-desktop.jpg)

![Home page on a 390 px phone](portfolio-references-2026-12-01/baseline-home-phone.jpg)

![Projects page at 1440 by 900](portfolio-references-2026-12-01/baseline-projects-desktop.jpg)

## Browser features the site uses

Found in `src/styles/`, `src/components/` and `src/layouts/`. Support is from search summaries of
caniuse and MDN and from known release data; each row should be checked once against the linked
page.

| Feature                                                                          | Where                            | Gap in one engine                                                            | Fallback today                                                                     |
| :------------------------------------------------------------------------------- | :------------------------------- | :--------------------------------------------------------------------------- | :--------------------------------------------------------------------------------- |
| `@view-transition { navigation: auto }` (cross-document)                         | `motion.scss`                    | Firefox: partial or none in recent versions (caniuse lists partial from 144) | The page changes with no fade. Nothing breaks.                                     |
| `text-wrap: pretty`                                                              | `base.scss` (body text)          | Firefox: not supported                                                       | Normal line breaking. Nothing breaks.                                              |
| `scrollbar-gutter: stable`                                                       | `base.scss`                      | Safari: support not confirmed                                                | Inside `@supports`; without it the page may shift by a scrollbar width on desktop. |
| `text-wrap: balance`                                                             | `base.scss` (headings)           | None in the target versions                                                  | Normal wrapping                                                                    |
| `:has()`                                                                         | `Nav.scss`, `_states.scss`       | None in the target versions (Firefox since 121, Safari since 15.4)           | None; the nav offset depends on it                                                 |
| `color-mix()`                                                                    | tokens, `Base.scss`, `Mark.scss` | None in the target versions                                                  | None needed                                                                        |
| `backdrop-filter`                                                                | `Nav.scss`                       | None; the `-webkit-` form is also written                                    | The bar keeps its translucent fill                                                 |
| `dvh`, `aspect-ratio`, `inset`, `clamp()`, `:where()`, `:is()`, `:focus-visible` | several                          | None in the target versions                                                  | None needed                                                                        |

Every gap is a progressive enhancement: no engine in the target range loses content or layout.

## Finding: a build without network ships no webfonts

When `api.fontsource.org` is unreachable, `astro build` logs `Could not initialize provider
fontsource-...` and still exits 0. The built pages then hold `--font-display: Gabarito-<hash>, ...`
with no `@font-face` and no preload, so every heading falls back to Avenir Next, Segoe UI or the
system face. `pnpm build-check` printed `earlier build check OK` over that font-less `dist/`, and
no other step of `pnpm validate` looks for `@font-face`, so the gate would pass such a build. This is a
success-shaped default the agreements forbid, and a deploy during a Fontsource outage would ship
it. A cheap guard: a check over `dist/` that each page with `--font-display` also has an
`@font-face` for that family. This run opens no issue, as instructed; the owner decides.

## Finding: a printed or saved PDF page is almost blank

Chrome, Safari and Firefox print without background colours unless the reader turns that option
on, to save ink ([Mozilla bug 381466](https://bugzilla.mozilla.org/show_bug.cgi?id=381466),
[WebKit bug 306884](https://bugs.webkit.org/show_bug.cgi?id=306884),
[Stefan Judis on `print-color-adjust`](https://www.stefanjudis.com/blog/color-adjust-trumps-user-agent-setting-about-background-printing)).
The site's only print rule is `@media print { .nav-bar { position: absolute } }`, so the dark room
disappears and its light text stays. Printing `/about/` from Chromium with the default settings
gives the left page below: the heading is `rgb(246 247 249)` and the body text `rgb(201 208 218)` on
white paper, a contrast of about 1.1:1 and 1.6:1. Ben Dodson's and Max Böck's sites, printed the
same way, read normally (middle and right). The WebKit report above says Safari's preview can even
show blank space where light text on a dark page should be. Saving as PDF is how a page often
reaches a hiring committee, so this is proposal 1.

![Default print of martonpaulo.com/about, bendodson.com and mxb.dev](portfolio-references-2026-12-01/print-default-about-dodson-mxb.jpg)

## What mobbin.com offers and what transfers

Seen logged out on 2026-12-01. The library itself (`/discover/...`) sends a logged-out visitor to
the landing page, so its filter panel was seen only in the landing's preview, and the layered
filters and sticky tabs of the 2025 updates
([alternativeto.net, 2025-07](https://alternativeto.net/news/2025/7/new-mobbin-update-adds-layered-filters-and-sticky-tabs),
[alternativeto.net, 2025-08](https://alternativeto.net/news/2025/8/ui-ux-research-tool-mobbin-adds-website-support-enhanced-filters-and-unified-research))
were not used.

![Mobbin Explore at 1440 px](portfolio-references-2026-12-01/mobbin-explore-desktop.jpg)

![Mobbin landing on a 390 px phone](portfolio-references-2026-12-01/mobbin-home-phone.jpg)

What it offers:

- **Layout:** one centred column. The [landing](https://mobbin.com/) opens with a three-line
  headline that has an app icon set between its words, a subtitle with the library's size, two
  buttons, and then a framed preview of the product itself. [Explore](https://mobbin.com/explore)
  stacks titled shelves: Browse by category, Popular collections, What's trending.
- **Navigation:** a plain top bar (MCP, Customers, Pricing, Log in). Inside the product, a
  segmented control switches Mobile, Web and Sites; on Explore it is three links, so it works
  without JavaScript.
- **Filters:** in the product preview, a panel of columns (Categories, Sections such as Hero,
  Pricing or 404, Styles such as Minimal or Dark), a Latest / Most popular switch and a Filter
  button. Explore offers four entry points as pill buttons: Categories, Screens, UI Elements, Flows.
- **Cards:** one anatomy everywhere: the screenshot on a light grey well with a 16 px radius, and
  under it the app's icon, name and one line. A collection card shows three overlapping screens of
  one theme. A trending card is one phone screen (156 × 337 px) with a row of pattern tags under
  it (Tab Bar, Top Navigation Bar).
- **Many items:** fixed card sizes and one aspect ratio per shelf, so hundreds of screens read as
  one set; horizontal shelves on the landing, grids on Explore.
- **Typography:** one variable grotesk, Saans. The Explore heading is 80 px, weight 652, line
  height 1.0 and tracking −0.6 px; section headings are 24 px at the same weight.
- **Motion:** after 3 s the landing runs 11 animations: the headline's icon slots change (the icons
  differed between two loads a minute apart), blocks reveal, a search phrase types itself over a
  sliding strip of screens, and a muted video loops.
- **Weight:** the landing transfers 1,786 KB on a phone and 7,321 KB on a desktop, of which 6,075 KB
  is the video; 544 KB of JavaScript in 25 scripts; 156 requests on a desktop. Its LCP element is headline text,
  and CLS stayed at or below 0.006. There is no dark scheme. Without JavaScript the landing keeps
  1,911 characters of text and the product pages 64. A cookie banner covers the preview.

What transfers to martonpaulo.com:

- **One card anatomy, one image ratio:** the site already does this (rules UI-17, UI-18: the 16:10
  art box). Mobbin confirms the choice; nothing to add.
- **Filters as links:** the Projects tabs are already links (UI-22). Confirmed.
- **Several screens of one product side by side:** transfers to the project pages that have no
  public site to link to ([proposal 8](#8-two-or-three-more-real-screens-on-a-private-project-page)).
- **An icon beside a product's name in running text:** transfers without the rotation
  ([proposal 6](#6-link-every-project-named-in-the-about-text)).

What does not transfer, for a recruiter reading one person's work:

- Counts as proof ("600,000 shipped screens"): on a person's site this is a stat counter, which
  UI-24 forbids.
- A faceted taxonomy: ten current projects need the Subject tabs, not Categories × Sections ×
  Styles.
- The rotating icons, typed search, reveals and looping video: UI-6 gives motion two jobs only, and
  COD-4 ships no script.
- The cookie banner and the agent (MCP) section: the site sets no cookies, and its AI proof is the
  agent tooling itself.
- An 80 px grotesk headline: the site has its own display face, Gabarito 700 with tight tracking
  (UI-19); nothing to borrow.

## Portfolio survey

Sixteen sites. Weights are first load without scrolling; "Dark" says whether the page follows the
system setting, offers a switch, or has one scheme.

|   # | Site and URL                                           | Found in             | Region stated on the site         | Focus                                     | Phone KB | Desktop KB | JS KB | Requests | Dark                    | Text without JS |
| --: | :----------------------------------------------------- | :------------------- | :-------------------------------- | :---------------------------------------- | -------: | ---------: | ----: | -------: | :---------------------- | --------------: |
|   1 | [Ben Dodson](https://bendodson.com/)                   | iOS Dev Directory    | United Kingdom                    | Freelance Apple app developer             |       39 |         36 |     2 |        9 | Follows system          |           4,012 |
|   2 | [Pol Piella](https://www.polpiella.dev/)               | iOS Dev Directory    | Spain                             | Indie Apple apps, developer tools, talks  |      600 |        600 |     5 |       14 | Follows system          |           1,880 |
|   3 | [Daniel Saidi](https://danielsaidi.com/)               | iOS Dev Directory    | Not stated                        | Freelance Apple developer, apps and SDKs  |    2,738 |      2,739 |   205 |       33 | One scheme              |           1,458 |
|   4 | [Rodrigo Pombo](https://pomb.us/)                      | personalsit.es       | Not stated                        | Developer tools (Code Hike)               |      390 |        365 |   208 |       19 | One scheme              |           5,404 |
|   5 | [Daniel Roe](https://roe.dev/)                         | personalsit.es       | Scotland                          | Open source lead (Nuxt)                   |    1,016 |        797 |   103 |      111 | Follows system, switch  |           1,542 |
|   6 | [Luciano Mammino](https://loige.co/)                   | personalsit.es       | Not stated                        | Cloud architect and full stack developer  |      406 |        506 |   167 |       25 | Follows system, switch  |           4,230 |
|   7 | [Axel Valdez](https://axel.mx/)                        | personalsit.es       | Mexico                            | Design engineer                           |      282 |        281 |     3 |       11 | Follows system, setting |           7,885 |
|   8 | [Max Böck](https://mxb.dev/)                           | personalsit.es       | Austria (Vienna)                  | Front-end developer, studio co-founder    |      151 |        111 |    13 |       16 | Follows system, switch  |           1,817 |
|   9 | [Kilian Valkhof](https://kilianvalkhof.com/)           | personalsit.es       | Not stated                        | Developer tools maker                     |      297 |        298 |    33 |       19 | One scheme              |           2,668 |
|  10 | [Ryan Mulligan](https://ryanmulligan.dev/)             | personalsit.es       | Not stated                        | Front-end and CSS                         |      166 |        176 |     3 |       23 | Follows system, switch  |           3,484 |
|  11 | [Linus Bohman](https://linusbohman.se/)                | personalsit.es       | Sweden (Swedish copy)             | Maker: code, games, writing               |    1,357 |      1,357 |     5 |       15 | One scheme              |           2,637 |
|  12 | [Eduardo Calvo López](https://educalvolopez.com/)      | developer-portfolios | Spain (Madrid)                    | Senior AI design engineer                 |    4,491 |      4,661 |   531 |      124 | Follows system, switch  |           1,212 |
|  13 | [Delba de Oliveira](https://delba.dev/)                | developer-portfolios | Not stated                        | Developer experience and education        |      487 |        487 |   140 |       20 | One scheme              |           1,418 |
|  14 | [Dheeraj Akula](https://dheerajakula.dev/)             | developer-portfolios | Pacific time ("PST" label)        | Software engineer, coding-agent harnesses |      635 |        672 |   430 |       35 | One scheme              |           9,588 |
|  15 | [Carlton Lindsay](https://carlton.dev/)                | developer-portfolios | Not stated (studied in Barcelona) | Design engineer, AI research tools        |      383 |        383 |   193 |       20 | One scheme (dark)       |           1,429 |
|  16 | [César Gómez](https://cesargomez.dev/)                 | developer-portfolios | Not stated                        | Senior full stack, Vue and Node           |      629 |        635 |   445 |       84 | One scheme (dark)       |           3,962 |
|   – | [martonpaulo.com](https://martonpaulo.com/), for scale | –                    | Latin America and Spain           | Senior full stack and AI developer        |      152 |        116 |     0 |       10 | One scheme (dark)       |           2,168 |

Only Ben Dodson's site (39 KB) and Max Böck's (151 KB on a phone) weigh less than the
martonpaulo.com home page. Seven of the sixteen ship more JavaScript than that whole home page
weighs on a phone (152 KB).

### 1. Ben Dodson

![Ben Dodson at 1440 px](portfolio-references-2026-12-01/ref-dodson-desktop.jpg)
![Ben Dodson on a phone](portfolio-references-2026-12-01/ref-dodson-phone.jpg)

- **Hero:** the heading is the offer ("Freelance Apple App Developer & Consultant"); one paragraph
  gives the start year (2008), the platforms in bold, and who he works with.
- **Project presentation:** his own apps are a list in which each name is a coloured label
  followed by one checkable result: an award, an acquisition, an Apple feature, press coverage with
  links. The [portfolio page](https://bendodson.com/portfolio/) gives each client a case: icon,
  name, one line, the contract's length ("Ongoing contract since 2018"), device screenshots, three
  paragraphs on the technical work (DRM, a caching layer, the tvOS focus engine), and two links:
  how it was built, and the App Store.
- **Proof of skill:** named outcomes with sources, never adjectives.
- **Contact:** a nav item and an inline link. **Motion:** none seen. **Dark mode:** follows the
  system. Prints cleanly with default settings.
- **Borrow:** the result line with a source, the case structure, the weight (39 KB).

### 2. Pol Piella

![Pol Piella at 1440 px](portfolio-references-2026-12-01/ref-piella-desktop.jpg)
![Pol Piella on a phone](portfolio-references-2026-12-01/ref-piella-phone.jpg)

- **Hero:** illustrated avatar, name, one sentence ("App Developer, Public Speaker and Content
  Creator from Spain"), one Contact Me button.
- **Project presentation:** apps as rows of icon, name and one line, much like the site's Projects
  rows. Talks follow, grouped under year headings, each with event and date.
- **Proof:** the dated talk list. **Dark mode:** follows the system.
- **Borrow:** dates and year groups on a list of activities. Avoid: 542 KB of images for three
  icons and an avatar.

### 3. Daniel Saidi

![Daniel Saidi at 1440 px](portfolio-references-2026-12-01/ref-saidi-desktop.jpg)
![Daniel Saidi on a phone](portfolio-references-2026-12-01/ref-saidi-phone.jpg)

- **Hero:** photo, social icons, two sentences whose key words are links.
- **Navigation:** Apps, SDKs, Open-Source, Talks: each item is a kind of proof.
- **Weight:** 2.7 MB, 2.4 MB of it images; 205 KB of JavaScript. **Dark mode:** one dark blue
  scheme.
- **Borrow:** naming proof types. Avoid: the image weight.

### 4. Rodrigo Pombo

![Rodrigo Pombo at 1440 px](portfolio-references-2026-12-01/ref-pombo-desktop.jpg)
![Rodrigo Pombo on a phone](portfolio-references-2026-12-01/ref-pombo-phone.jpg)

- **Hero:** photo and one sentence of positioning: "An overengineer building tools for better code
  reading comprehension".
- **Project presentation:** one long timeline. Every entry has a type (Project, Podcast, Blog post,
  Talk, Video) and a date in the left column, and a title and one line on the right.
- **Proof:** the dated, typed record. Without JavaScript all 5,404 characters of text remain.
- **Borrow:** a type and a date for each item.

### 5. Daniel Roe

![Daniel Roe at 1440 px](portfolio-references-2026-12-01/ref-roe-desktop.jpg)
![Daniel Roe on a phone](portfolio-references-2026-12-01/ref-roe-phone.jpg)

- **Hero:** two sentences naming the team he leads (Nuxt core team) and his previous title (CTO).
  A line in the footer says where he is now ("is currently in Scotland").
- **Project presentation:** recent streams with thumbnails, then upcoming talks.
- **Dark mode:** follows the system, with a switch. **Weight:** 1 MB on a phone, 111 requests.
- **Borrow:** the role sentence with a team and a title. Avoid: the request count.

### 6. Luciano Mammino

![Luciano Mammino at 1440 px](portfolio-references-2026-12-01/ref-mammino-desktop.jpg)
![Luciano Mammino on a phone](portfolio-references-2026-12-01/ref-mammino-phone.jpg)

- **Hero:** name, title ("Cloud Architect & Full Stack Developer") and a photo; under it four
  third-party credentials as badge images (AWS Serverless Hero, AWS Solutions Architect
  Professional, Microsoft MVP, an ambassador programme).
- **Navigation:** Blog, Books, Speaking, About, a theme switch. Images are served as AVIF.
- **Borrow:** third-party recognition next to the title, as text rather than badge images (UI-24).

### 7. Axel Valdez

![Axel Valdez at 1440 px](portfolio-references-2026-12-01/ref-axel-desktop.jpg)
![Axel Valdez on a phone](portfolio-references-2026-12-01/ref-axel-phone.jpg)

- **Hero:** a greeting in a monospaced face, a photo, a first-person paragraph that states the role,
  the city (Hermosillo, Mexico) and the years in the industry.
- **Technique:** 3 KB of JavaScript, a cross-document view transition like the site's, 7,885
  characters of text without JavaScript.
- **Borrow:** confirms the site's script-free approach and the plain statement of place.

### 8. Max Böck

![Max Böck at 1440 px](portfolio-references-2026-12-01/ref-mxb-desktop.jpg)
![Max Böck on a phone](portfolio-references-2026-12-01/ref-mxb-phone.jpg)

- **Hero:** an eyebrow ("Hello, my name is Max"), a five-word heading, one sentence naming his
  studio and city.
- **Navigation:** numbered (01 home, 02 writing, 03 notes, 04 about). Featured posts are image
  cards with a like count.
- **Technique:** AVIF images, 151 KB on a phone, a print that reads normally.
- **Borrow:** AVIF ([proposal 7](#7-serve-the-screenshots-as-avif-webp-as-the-fallback)), the
  print result ([proposal 1](#1-print-and-save-as-pdf-in-ink-on-paper)).

### 9. Kilian Valkhof

![Kilian Valkhof at 1440 px](portfolio-references-2026-12-01/ref-valkhof-desktop.jpg)
![Kilian Valkhof on a phone](portfolio-references-2026-12-01/ref-valkhof-phone.jpg)

- **Hero:** a handwritten name and a tagline that is the positioning ("Building tools that make
  developers awesome."); the home is his writing.
- **Technique:** a `<script type="speculationrules">` block that prefetches same-origin links with
  `conservative` eagerness.
- **Borrow:** speculation rules
  ([proposal 9](#9-prefetch-the-next-page-with-speculation-rules)).

### 10. Ryan Mulligan

![Ryan Mulligan at 1440 px](portfolio-references-2026-12-01/ref-mulligan-desktop.jpg)
![Ryan Mulligan on a phone](portfolio-references-2026-12-01/ref-mulligan-phone.jpg)

- **Hero:** a strip of his CSS demos as images, with a scrubber and two checkboxes; then a sentence
  and a list that begins "The latest site build was deployed in the morning on October 31st."
- **Dark mode:** follows the system, with a four-way switch.
- **Borrow:** the build date
  ([proposal 10](#10-say-when-the-site-was-last-built)). Avoid: the playful controls.

### 11. Linus Bohman

![Linus Bohman at 1440 px](portfolio-references-2026-12-01/ref-bohman-desktop.jpg)
![Linus Bohman on a phone](portfolio-references-2026-12-01/ref-bohman-phone.jpg)

- **Hero:** a Swedish greeting and a two-line heading; three pill links above it.
- **Project presentation:** "Favourite projects right now": cards with an image, a title, one line
  and tags that include a status ("active") and a year.
- **Weight:** 1.4 MB, 1.1 MB of it images.
- **Borrow:** the "right now" framing, which the site's Lately section already has.

### 12. Eduardo Calvo López

![Eduardo Calvo López at 1440 px](portfolio-references-2026-12-01/ref-calvo-desktop.jpg)
![Eduardo Calvo López on a phone](portfolio-references-2026-12-01/ref-calvo-phone.jpg)

- **Layout:** a centred column with two side rails. The left rail shows the last visitor's city,
  an availability dot, today's steps and heart rate, and "Based in Madrid, Spain" with coordinates;
  the right one a visit counter, theme and sound settings, and social links.
- **Hero:** photo, name, a paragraph with his title (Senior AI Design Engineer) and employer.
- **Project presentation:** a horizontal row of screenshot cards; an Experience list (logo,
  company, role, year); a Lab; dated articles; a closing call ("Shall we build together?"). On a
  phone the navigation is a floating pill at the bottom.
- **Weight:** 4.5 MB, 531 KB of JavaScript, 2.7 MB of video, 124 requests.
- **Borrow:** the row of screenshots
  ([proposal 8](#8-two-or-three-more-real-screens-on-a-private-project-page)). Avoid: the live
  visitor and health data, which need tracking and a server.

### 13. Delba de Oliveira

![Delba de Oliveira at 1440 px](portfolio-references-2026-12-01/ref-delba-desktop.jpg)
![Delba de Oliveira on a phone](portfolio-references-2026-12-01/ref-delba-phone.jpg)

- **Layout:** two columns: Portfolio and Work on the left, About with a photo and links on the
  right.
- **Project presentation:** each work item is the linked product name followed by what she did on
  it: "Built, authored, and maintained"; "IA, asset sourcing, and technical writing review".
- **Contact:** an open-to-work sentence with a "Let's talk" button.
- **Borrow:** the role phrase per item
  ([proposal 2](#2-say-your-role-and-one-result-on-every-project)). Avoid: the open-to-work line,
  a non-goal in `docs/product.md`.

### 14. Dheeraj Akula

![Dheeraj Akula at 1440 px](portfolio-references-2026-12-01/ref-akula-desktop.jpg)
![Dheeraj Akula on a phone](portfolio-references-2026-12-01/ref-akula-phone.jpg)

- **Hero:** name and role, then a paragraph that walks the career one technical step at a time
  (creator tools, a compiler for an AI chip, a RAG product, then "agent harness engineering: a VS
  Code extension built on OpenCode that puts coding agents in front of every engineer"); employer
  logos; a contribution grid ("5806 commits · 75 active days"); a chat widget.
- **Weight:** 635 KB, 430 KB of JavaScript. Illustrated, one light scheme.
- **Borrow:** describing agent work by what it does for engineers, which supports
  [proposal 3](#3-explain-one-hard-part-on-each-private-project-page). The career paragraph is
  covered by the recruiter research (P5, P6).

### 15. Carlton Lindsay

![Carlton Lindsay at 1440 px](portfolio-references-2026-12-01/ref-carlton-desktop.jpg)
![Carlton Lindsay on a phone](portfolio-references-2026-12-01/ref-carlton-phone.jpg)

- **Layout:** panels on a node graph joined by cables (hero, work index, readme, effects).
- **Project presentation:** a numbered work index; each row has the name, his role ("design &
  full-stack development"), the year and an Open link.
- **Privacy:** a prompt asks to record the visit. Dark only.
- **Borrow:** the role per row
  ([proposal 2](#2-say-your-role-and-one-result-on-every-project)). Avoid: session recording.

### 16. César Gómez

![César Gómez at 1440 px](portfolio-references-2026-12-01/ref-cesar-desktop.jpg)
![César Gómez on a phone](portfolio-references-2026-12-01/ref-cesar-phone.jpg)

- **Hero:** role as the heading ("Frontend Solutions Architect & Senior Fullstack Engineer"), a
  terminal-style command index, two buttons ("Discuss a project", "See proven product work"), a CV
  download, three stat tiles (13+ years, 40+ modules, 5 technologies), stack words, a photo with a
  "Status operational" label, a chat bubble, a Spanish switch.
- **Weight:** 629 KB, 445 KB of JavaScript, 84 requests. Dark only.
- **Borrow:** a button label that names the proof. Most of the rest is what UI-24 and the product's
  non-goals rule out: stat counters, a CV download, a status badge.

### Looked at, not kept

| Site                                                | Found in             | Why not kept                                                      | Phone KB |
| :-------------------------------------------------- | :------------------- | :---------------------------------------------------------------- | -------: |
| [Guilherme Rambo](https://rambo.codes/)             | iOS Dev Directory    | A writing index only; no project presentation (110 KB, no script) |      110 |
| [Christian Selig](https://christianselig.com/)      | iOS Dev Directory    | A blog home                                                       |    1,860 |
| [David Smith](https://www.david-smith.org/)         | iOS Dev Directory    | A blog home; 27 MB of images on first load                        |   27,921 |
| [Henry Desroches](https://henry.codes/)             | personalsit.es       | An editorial art piece; not aimed at hiring                       |      557 |
| [Håkon Underbakke](https://haakon.dev/)             | personalsit.es       | Rendered by script; no LCP was recorded                           |      654 |
| [J Lopes](https://jlopes.eu/)                       | personalsit.es       | A canvas logo; 555 characters of text without JavaScript          |      199 |
| [Zach Leatherman](https://www.zachleat.com/)        | personalsit.es       | A blog home                                                       |      207 |
| [Salma Alam-Naylor](https://whitep4nth3r.com/)      | personalsit.es       | A content hub; little project proof on the home page              |      674 |
| [Cassidy Williams](https://cassidoo.co/)            | personalsit.es       | A link hub                                                        |      400 |
| [Lynn Fisher](https://lynnandtonic.com/)            | personalsit.es       | Annual art redesigns; 76 characters of text without JavaScript    |      390 |
| [Emanuel Borges](https://emanueleborges.github.io/) | developer-portfolios | Template layout; nothing the kept sites do not show better        |      312 |

## Proposals

Ranked by what they add for the recruiter, divided by their cost. Each keeps COD-4 (no script)
unless it says otherwise. Proposals that change copy need the owner's words, because every claim
must have a source (`docs/product.md`, UI-23). "Owner decision" marks a new pattern, which COD-14
asks to raise first.

Shared support facts: plain HTML, CSS custom properties, `@media print`, `<time>`, `<picture>`,
grid and `scroll-snap` work in Chromium, WebKit and Firefox at the current and two previous
versions. Lazy images need Chrome 77, Firefox 75, Safari 15.4
([caniuse](https://caniuse.com/loading-lazy-attr)); AVIF needs Chrome 85, Firefox 93, Safari 16.4
([caniuse](https://caniuse.com/avif)); speculation rules are Chromium only
([caniuse](https://caniuse.com/wf-speculation-rules)).

|   # | Proposal                                                 | Reference                          | Cost                                  | LCP / CLS                        | Owner decision |
| --: | :------------------------------------------------------- | :--------------------------------- | :------------------------------------ | :------------------------------- | :------------- |
|   1 | Print and save as PDF in ink on paper                    | Ben Dodson, Max Böck               | about 0.3 KB of CSS                   | none on screen / 0               | no             |
|   2 | Say your role and one result on every project            | Delba de Oliveira, Carlton, Dodson | about 0.1 KB of HTML per project      | none / 0                         | yes (fields)   |
|   3 | Explain one hard part on each private project page       | Ben Dodson, Dheeraj Akula          | about 0.5 KB of HTML per page         | none / 0                         | yes (copy)     |
|   4 | Link one representative change per public project        | Ben Dodson, Rodrigo Pombo          | about 0.1 KB per project              | none / 0                         | yes (field)    |
|   5 | Date and source each Lately item                         | Rodrigo Pombo, Pol Piella          | about 0.3 KB of HTML                  | none / 0                         | yes (copy)     |
|   6 | Link every project named in the About text               | Ben Dodson, Mobbin                 | 0.3 KB text, or about 4 KB with icons | none / 0                         | no             |
|   7 | Serve the screenshots as AVIF, WebP as the fallback      | Max Böck, Luciano Mammino          | −93 KB at full size, measured         | small gain on phones / 0         | no             |
|   8 | Two or three more real screens on a private project page | Mobbin, Ben Dodson, Calvo López    | 15 to 40 KB per image, lazy           | none / 0                         | yes (pattern)  |
|   9 | Prefetch the next page with speculation rules            | Kilian Valkhof, Minimal Gallery    | 0.2 KB of HTML                        | faster next page in Chromium / 0 | yes (COD-4)    |
|  10 | Say when the site was last built                         | Ryan Mulligan                      | about 40 bytes                        | none / 0                         | yes            |
|  11 | A photo on About                                         | eight of the sixteen sites         | 8 to 15 KB                            | none if below the heading / 0    | yes            |

### 1. Print and save as PDF in ink on paper

- **What:** an `@media print` block that redefines the colour tokens for paper (dark ink on white,
  tile inks dark), hides the glow, grain and navigation pill, and keeps every section in reading
  order. Optionally prints the address after each external link, so a paper copy keeps its sources.
- **Why it helps:** a page printed or saved as PDF today has text at about 1.1:1 to 1.6:1 contrast
  ([finding](#finding-a-printed-or-saved-pdf-page-is-almost-blank)); a recruiter who saves the About
  page for a hiring committee hands on a blank page.
- **Reference:** Ben Dodson's and Max Böck's sites print readably with default settings.
- **Cost and speed:** about 0.3 KB of CSS inside the existing stylesheet; it applies only when
  printing, so screen LCP and CLS do not change.
- **Support and fallback:** `@media print` and custom properties in every target engine; no
  script. The fix does not rely on `print-color-adjust: exact`, which would print the dark room and
  waste ink.
- **Reuse:** one override of the published tokens in `src/styles/tokens.scss` (`--bg`, `--text`,
  `--text-muted`, `--heading`, `--tile-ink-light`, `--tile-ink-light-muted`), so no component
  changes (COD-2, COD-8). UI-13 gains one clause: print is paper, not a second scheme. The guard:
  extend `tests/contrast.test.mjs` to check the print values at AA on white.

### 2. Say your role and one result on every project

- **What:** two optional fields per project in `db/projects.json`: `role` ("Alone: design, code and
  release", or the part he did in a team) and `result` (one checkable fact with its link: a
  release, a directory listing, users). The project page shows them as two more rows of its
  definition list; a Projects row can show the role after the tagline.
- **Why it helps:** a recruiter for a senior role asks what this person did, not what the product
  is. Today the project pages say what the product does, its stack, year and status.
- **Reference:** Delba de Oliveira's work list ("Built, authored, and maintained"), Carlton
  Lindsay's work index ("design & full-stack development"), Ben Dodson's contract lengths and
  outcomes.
- **Cost and speed:** about 0.1 KB of HTML per project; text only.
- **Support and fallback:** plain HTML.
- **Reuse:** `DefinitionList`, the existing labels in `db/copy.json`, the schema (CNT-1, CNT-2); a
  result is a claim with a source, as `docs/product.md` requires; the GitHub figures of
  [#83](https://github.com/martonpaulo/martonpaulo.github.io/issues/83) stay where they are and are
  not repeated.

### 3. Explain one hard part on each private project page

- **What:** on Panoram, Workbench and DELE Diario, whose code is private, a short section of two to
  four sentences on one technical problem and how it was solved (for Panoram, for example, how the
  Matrix service keeps an encrypted local store), written by Marton.
- **Why it helps:** for a private project the page is the only proof; a hiring manager judges depth
  by one concrete decision, not by a stack list.
- **Reference:** Ben Dodson's client cases (DRM, a caching layer, the focus engine, each in plain
  sentences); Dheeraj Akula's description of agent-harness work by what it does for engineers.
- **Cost and speed:** about 0.5 KB of HTML per page; below the art, so LCP is unchanged.
- **Support and fallback:** plain HTML.
- **Reuse:** `SectionHeading`, body text and the reading measure of
  [#89](https://github.com/martonpaulo/martonpaulo.github.io/issues/89), `src/styles/pages/project.scss`;
  the text lives in `db/projects.json` (CNT-1).

### 4. Link one representative change per public project

- **What:** for each public repository, one link to a pull request or commit that shows how the
  work is done: the issue, the change, its tests and its CI run. For agent-written work, a pull
  request whose description and review show the gate.
- **Why it helps:** a senior hiring manager reads code; one chosen change shows review, tests and
  scope faster than a repository root.
- **Reference:** Ben Dodson's "Read about the initial development" link under each case; Rodrigo
  Pombo's posts on how Code Hike works, listed beside the project.
- **Cost and speed:** about 0.1 KB per project.
- **Support and fallback:** plain links; the existing new-tab note applies.
- **Reuse:** a `links.change` value in `db/projects.json` and the link styles already used for a
  project's links. A private repository is never named (PRJ-6).

### 5. Date and source each Lately item

- **What:** each Lately item gets a month (`<time datetime="2026-11">November 2026</time>`) and,
  where one exists, a link to its evidence (a repository, a release, a public issue).
- **Why it helps:** dates show the work is current; links let a recruiter check a claim in one
  click, as the product's "no claim without a source" rule asks.
- **Reference:** Rodrigo Pombo's typed, dated timeline; Pol Piella's talks grouped by year.
- **Cost and speed:** about 0.3 KB of HTML.
- **Support and fallback:** plain HTML.
- **Reuse:** `person.now` in `db/person.json` becomes a list of objects (text, month, link) under
  its schema; the date takes `--text-muted` and `--text-sm`. A date makes age visible, which is the
  point: an old date asks for an update instead of hiding it.

### 6. Link every project named in the About text

- **What:** in the About paragraphs, each project name (WindowHop, Meantime, Ink Tools, Tabelo,
  Workbench) links to where its tile links, optionally with its icon at text size before the name.
- **Why it helps:** the About text makes claims; each becomes one click from its proof.
- **Reference:** Ben Dodson's app names in running text, each a coloured label next to its result;
  Mobbin's app icons set between the words of its headline.
- **Cost and speed:** text links about 0.3 KB; with icons about 1 KB each at 2× (the icons exist
  already); below the heading and smaller than the paragraph, so LCP is unchanged; `width` and
  `height` keep CLS at 0.
- **Support and fallback:** plain HTML and `loading="lazy"` images.
- **Reuse:** the project targets in `src/lib/targets.ts`, the link accent (UI-14), the icons of
  `ProjectRow` (PRJ-12), the new-tab note.

### 7. Serve the screenshots as AVIF, WebP as the fallback

- **What:** emit AVIF first and WebP second in the existing image helper, through `<picture>`.
- **Why it helps:** the home page is the first page a recruiter opens, often on a phone, and 74 %
  of its phone weight is the tile images (112 of 152 KB).
- **Measured:** the six home art files at their largest width, re-encoded with ImageMagick 7.1.2
  at AVIF quality 55: 151.9 KB of WebP became 58.8 KB of AVIF (−61 %), with an SSIM distance of
  0.0003 to 0.0046 (0 is identical). Meantime 56.3 → 21.6 KB, WindowHop 39.2 → 13.7 KB, Tabelo
  36.1 → 12.3 KB, Ink Tools 14.2 → 7.4 KB.
- **Reference:** Max Böck, Luciano Mammino and Minimal Gallery serve AVIF.
- **Cost and speed:** fewer bytes; LCP is text on the home page, so the gain is in load time, not
  LCP; CLS stays 0 because `width` and `height` do not change. Build time grows, as AVIF encodes
  slower: measure it (COD-13).
- **Support and fallback:** AVIF in Chrome 85, Firefox 93 and Safari 16.4 and later, so every target
  version; any other browser takes the WebP source.
- **Reuse:** `src/lib/images.ts` and the components that call it; UI-18's capture rules are
  unchanged. Check the Brave case of
  [#81](https://github.com/martonpaulo/martonpaulo.github.io/issues/81) with the new format.

### 8. Two or three more real screens on a private project page

- **What:** under the art of a private project page with an interface (Panoram, DELE Diario; for
  Workbench, its Inbox page), a row of two or three more real captures, filled with synthetic data.
  A grid on wide screens; on a phone a row that snaps sideways.
- **Why it helps:** these projects have no public site to click through to, so the page must show
  the product working.
- **Reference:** Mobbin's collections (three screens of one product side by side) and its fixed
  card ratio; Ben Dodson's several device shots per client; Eduardo Calvo López's row of project
  screenshots.
- **Cost and speed:** 15 to 40 KB per image in WebP at the art box's size (7 to 22 KB in AVIF),
  `loading="lazy"` below the fold, so LCP is unchanged; intrinsic sizes keep CLS at 0.
- **Support and fallback:** grid and `scroll-snap` in every target engine; without them the
  captures stack. No script.
- **Reuse:** the art box ratio (`--card-art-ratio`), the radius tokens, UI-18 and PRJ-3 (real
  captures, nothing mocked), the synthetic-data rule of the agreements. A screens row is a new
  pattern (COD-14).

### 9. Prefetch the next page with speculation rules

- **What:** one block in `Base.astro`:
  `<script type="speculationrules">{"prefetch":[{"source":"document","where":{"href_matches":"/*"},"eagerness":"moderate"}]}</script>`.
- **Why it helps:** in Chrome and Edge, a hovered or pressed internal link is fetched before the
  click, so the cross-document view transition starts with the next page ready.
- **Reference:** Kilian Valkhof's site and Minimal Gallery both ship such a block.
- **Cost and speed:** 0.2 KB of HTML; a few extra requests to GitHub Pages on hover. The next
  page's load gets faster in Chromium (not measured here; see
  [Chrome's guide](https://developer.chrome.com/docs/web-platform/prerender-pages)). No effect on
  the current page's LCP or CLS.
- **Support and fallback:** Chromium only; WebKit and Firefox ignore an unknown script type and load
  the page normally ([MDN](https://developer.mozilla.org/en-US/docs/Web/API/Speculation_Rules_API)).
- **Reuse:** the layout owns `<head>` (COD-5). COD-4 says the site ships no client JavaScript; the
  block is JSON data, like the JSON-LD block, but the owner decides whether COD-4 allows it.

### 10. Say when the site was last built

- **What:** one footer line, "Updated 1 December 2026", from the date of the commit the build ran
  on.
- **Why it helps:** shows the site is kept up; a recruiter can trust the rest is current.
- **Reference:** Ryan Mulligan's "The latest site build was deployed in the morning on October
  31st."
- **Cost and speed:** about 40 bytes.
- **Support and fallback:** plain HTML, `<time>`.
- **Reuse:** `Footer.astro`, the label in `db/copy.json`, the date read once at build. Risk: a
  dependency-only deploy also moves the date; and when the site rests for months, the line shows
  it. The same reasoning made the availability badge a non-goal, so the owner decides.

### 11. A photo on About

- **What:** one real photo of Marton on About, beside or under the heading, with alt text.
- **Why it helps:** puts a face to the name and matches the LinkedIn profile, which helps a remote
  recruiter who must judge that the person is real; eight of the sixteen sites show one (Pombo,
  Saidi, Mammino, Valdez, Böck, Calvo López, de Oliveira, César Gómez); Ben Dodson and Pol Piella
  use an illustrated likeness.
- **Cost and speed:** 8 to 15 KB in AVIF or WebP at 2× for a 10 rem square; LCP stays the text when
  the image is smaller than the first paragraph; intrinsic size keeps CLS at 0.
- **Support and fallback:** plain `<img>`.
- **Reuse:** the image helper, `--radius-lg`; the design intent in `docs/design-system.md` ("Play",
  warm and curious) should name it. It is personal data the owner chooses to publish.

## Not proposed, and why

- **A light scheme or a theme switch** (Roe, Mammino, Böck, Mulligan, Calvo López): UI-13 keeps one
  dark scheme and UI-24 rules out a theme toggle.
- **An open-to-work line, an availability dot or a CV download** (de Oliveira, Calvo López, Gómez):
  non-goals in `docs/product.md`.
- **Stat tiles, credential badges as images, employer logo strips and contribution grids**
  (Gómez, Mammino, Akula): UI-24 forbids stat counters and tech-icon walls, and a logo strip is the
  same kind of sign; a credential can be one line of text in the work history of the recruiter
  research (P6).
- **Live visitor, health or location data, a session-recording prompt, a chat widget, a command
  palette** (Calvo López, Carlton, Akula, Gómez): each needs a script, a server or tracking (COD-4,
  the no-cookie non-goal).
- **A blog-first home** (Rambo, Selig, Smith, Böck, Valkhof): the site hosts no blog.
- **A bottom navigation pill on phones** (Calvo López): UI-20 settled a fixed top pill
  ([#76](https://github.com/martonpaulo/martonpaulo.github.io/issues/76)).
- **A contact button under the hero** (Piella, Gómez): the pill's Contact item is one tap away on
  every page; a second button would compete with the tiles.
- **Mobbin's rotating icons, typed search and autoplay video:** UI-6 and COD-4.

## Sources

Captures and measurements of this run (Playwright 1.63, Chromium 153; the scripts and raw JSON
were scratch files and are not kept): every site in the survey tables, linked there.

Galleries and lists:

- [personalsit.es](https://personalsit.es/)
- [iOS Dev Directory](https://iosdevdirectory.com/)
- [developer-portfolios](https://github.com/emmabostian/developer-portfolios)
- [Minimal Gallery, portfolio tag](https://minimal.gallery/tag/portfolio/)
- [Siteinspire, portfolio category](https://www.siteinspire.com/websites?categories=portfolio)
- [Awwwards, portfolio category](https://www.awwwards.com/websites/portfolio/)
- [recent.design](https://recent.design/) (where godly.website now redirects)

Mobbin:

- [mobbin.com](https://mobbin.com/), [Explore](https://mobbin.com/explore),
  [Colors](https://mobbin.com/colors)
- [alternativeto.net, 2025-07](https://alternativeto.net/news/2025/7/new-mobbin-update-adds-layered-filters-and-sticky-tabs)
- [alternativeto.net, 2025-08](https://alternativeto.net/news/2025/8/ui-ux-research-tool-mobbin-adds-website-support-enhanced-filters-and-unified-research)

Browser support and printing:

- [caniuse: AVIF](https://caniuse.com/avif)
- [caniuse: lazy loading](https://caniuse.com/loading-lazy-attr)
- [caniuse: speculation rules](https://caniuse.com/wf-speculation-rules)
- [MDN: Speculation Rules API](https://developer.mozilla.org/en-US/docs/Web/API/Speculation_Rules_API)
- [Chrome for Developers: prerender pages](https://developer.chrome.com/docs/web-platform/prerender-pages)
- [Mozilla bug 381466](https://bugzilla.mozilla.org/show_bug.cgi?id=381466)
- [WebKit bug 306884](https://bugs.webkit.org/show_bug.cgi?id=306884)
- [Stefan Judis: color-adjust and background printing](https://www.stefanjudis.com/blog/color-adjust-trumps-user-agent-setting-about-background-printing)
- [web.dev: same-document view transitions are Baseline](https://web.dev/blog/same-document-view-transitions-are-now-baseline-newly-available)
- [Chrome for Developers: cross-document view transitions](https://developer.chrome.com/docs/web-platform/view-transitions/cross-document)
- [caniuse: cross-document view transitions](https://caniuse.com/cross-document-view-transitions)
- [caniuse: text-wrap: pretty](https://caniuse.com/wf-text-wrap-pretty)
- [caniuse: scrollbar-gutter](https://caniuse.com/mdn-css_properties_scrollbar-gutter)
- [web-features explorer: text-wrap: pretty](https://web-platform-dx.github.io/web-features-explorer/features/text-wrap-pretty)
- [WebKit: better typography with text-wrap pretty](https://webkit.org/?p=16547)

Repository: `astro.config.ts`, `src/layouts/Base.astro`, `src/styles/`, `src/components/`,
`db/projects.json`, `db/person.json`, `docs/product.md`, `docs/design-system.md`, `docs/rules/` at
`2ad2406`; Lighthouse 12.8.2 JSON reports of the cloud run (not kept).
