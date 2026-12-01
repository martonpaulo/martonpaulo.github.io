# Visual proposals, 2026-12-01

A visual design critique of the site, written as a senior visual designer would review it: what to
change so it looks more beautiful and more finished. It does not check the site against its rules,
and it does not repeat the UI and UX audit of the same day. The owner approved every proposal on
2026-12-01; each one is an issue, listed in [Issues](#issues).

## Contents

- [How it was looked at](#how-it-was-looked-at)
- [Reading order of each page](#reading-order-of-each-page)
- [Proposals, ranked by visual impact](#proposals-ranked-by-visual-impact)
- [What already works](#what-already-works)
- [Compared with the reference and other sites](#compared-with-the-reference-and-other-sites)
- [Issues](#issues)

## How it was looked at

- Build: `origin/main` at `c98e3ab`, built with `pnpm build` and served locally. The live domain
  was not reachable from the session (the network policy refused it), so every screenshot is of
  the local build.
- Fonts: the build could not reach Fontsource, so Astro wrote no `@font-face`. The screenshots load
  the same two files the live site uses (Gabarito 700 and Figtree 400 from `@fontsource`) into the
  page before capture, so the type matches the live site.
- Widths 390, 834, 1280 and 1920 px, at a device scale of 2 for the first screen of each page and
  at 1 for full pages. The site has one scheme (dark), so there is no light capture.
- Pages: home, Projects (Everything and Earlier work), About, one project page (Workbench) and 404.
- Values were measured in Chromium with `getComputedStyle` and `getBoundingClientRect`, in CSS px
  at the width named.

Screenshots are in [`2026-12-01/`](2026-12-01/).

## Reading order of each page

| Page     | First                      | Second                               | Third                       |
| :------- | :------------------------- | :----------------------------------- | :-------------------------- |
| Home     | The 103 px headline        | The two aqua highlight slabs in lede | The tiles                   |
| Projects | The 103 px word "Projects" | The filter pills                     | The list, mostly below fold |
| About    | The 103 px word "About"    | Five more 64 px section headings     | The prose, centred          |
| Project  | The title                  | The "Get in touch" heading           | The body paragraph          |

The home page has a clear focal point. The other pages repeat the home hero at full size for a
one-word title, so the title wins and the content comes third.

## Proposals, ranked by visual impact

### 1. Set prose on a reading measure, aligned left

What looks weak: almost every paragraph is centred, and the column is the full container.

- About, 1280 px: three body paragraphs are centred across 1024 px, about 140 characters a line,
  four lines each ([p08](2026-12-01/p08-about-1280-full.jpg)).
- Home at 1920 px: the "Lately" items run 1536 px wide at 18 px, about 170 characters a line,
  aligned left under a centred heading ([p04](2026-12-01/p04-home-1920-full.jpg)).
- "Get in touch" is a centred 22 px paragraph 1024 px wide at 1280 px and 1536 px at 1920 px.
- The Workbench page body is a centred paragraph 1024 px wide
  ([p09](2026-12-01/p09-workbench-1280-full.jpg)).

Centred lines longer than two or three lines give every line a different start, so the eye has to
search for each new line. Comfortable reading is 60 to 75 characters.

Proposed change: add one prose width, `max-width: 38rem` (about 68 characters of Figtree at 18 px),
for every paragraph and list longer than two lines, aligned left, the block itself centred in the
container. Keep centring only for headings and ledes of at most two lines.
Mockup: [mock-prose-measure](2026-12-01/mock-prose-measure.jpg).

### 2. Emphasise the lede with brightness, not aqua slabs

What looks wrong: the hero lede marks two phrases with a solid `#7fd0e6` background, 0 px
vertical padding, square corners and `box-decoration-break: clone`.

- At 390 px the two marks break into six slabs over nine lines; the slabs are the largest areas of
  colour in the first screen ([p02](2026-12-01/p02-home-390-2x.jpg)).
- The aqua is the same as the primary button and the current navigation pill, so the slabs read as
  controls.
- The slab edges sit tight on the ascenders and descenders (`y` in "years" touches the bottom edge
  at 2x, [p01](2026-12-01/p01-home-1280-2x.jpg)).

Proposed change: drop the background; set the marked words in `--heading` (#f6f7f9, 14.4:1 on
`--bg`) inside the muted lede (#c9d0da, 10.0:1). The emphasis stays and the headline remains the
only loud thing. If the slab is kept, give it `padding: 0.05em 0.25em` and `border-radius: 0.25em`.
Mockup: [mock-hero-emphasis](2026-12-01/mock-hero-emphasis.jpg).

### 3. Give each project page a picture and a layout

What looks weak: the Workbench page is a title, one centred paragraph, three facts, a hairline, a
lone "Newer / Panoram" link at the left, and about 200 px of empty space before the contact block
([p09](2026-12-01/p09-workbench-1280-full.jpg)). It is the page a visitor lands on from a
tile, and it has less visual content than the tile.

Proposed change: under the title, show the tile's art in a 16:10 panel in the tile's own gradient,
`border-radius: 28px` like the tiles, full container width. Set the body on the 38 rem measure from
proposal 1, aligned left, with the facts as a two-column definition list beside it from 1024 px.
Put "Older" and "Newer" at the two ends of one row, each with the 48 px icon the Projects list
already has.

### 4. Make the tile art one family

What looks weak: of the six home tiles, three show a product screenshot cropped at the bottom
right edge (WindowHop, Meantime, Tabelo) and three show a 194 px app icon centred on the gradient
(Ink Tools, AtlasTint, Country Badge Generator). In the two-column grid this makes a
chequerboard: rich, rich / rich, rich / empty, empty
([p04](2026-12-01/p04-home-1920-full.jpg) at three columns, the home 1280 px full page at
two). The Ink Tools icon also carries a light 1 px edge that shows as a halo on the dark blue tile
([p12](2026-12-01/p12-cards-1280-2x-crop.jpg)).

Proposed change: give every tile the same kind of art. Either a screenshot anchored to the bottom
right for all six (AtlasTint and Country Badge Generator are web apps with a visual interface to
show), or, where no screenshot exists, the icon at the same position and inset as a screenshot
would start (bottom right, 32 px from the edges) instead of centred. Re-export the Ink Tools icon
without its light edge.

### 5. Serve the WindowHop screenshot at full density

What looks wrong: the WindowHop art is 1367 × 700 (ratio 1.95) in a 516 × 322 box (ratio 1.60)
with `object-fit: cover`, so it is drawn 1.36 times larger than the box width. `sizes` describes the
box, not the drawn width, so at 1280 px and a device scale of 2 the browser takes the 960 w file for
an image drawn about 629 CSS px wide: 1.53 device pixels per CSS pixel. The window cards and their
text are visibly soft next to the sharp type
([p12](2026-12-01/p12-cards-1280-2x-crop.jpg)). At a scale of 1 it is 0.90, upscaled.

Proposed change: export the card art at the box ratio (8:5) so `cover` does not enlarge it, or
multiply the `sizes` value for this tile by the enlargement. Check the other two cover images the
same way: Meantime (463 × 398) and Tabelo (463 × 413) crop instead of enlarge and are fine.

### 6. Keep the tile titles on one line across a row

What looks wrong: the Ink Tools kind label lists four kinds and wraps to two lines, so its title
sits at y = 800 while the WindowHop title beside it sits at y = 780 (1280 px). The 20 px step breaks
the row's top line ([p12](2026-12-01/p12-cards-1280-2x-crop.jpg)). The tagline below also
breaks at the hard hyphen: "Supernote e-" / "ink tablets".

Proposed change: show at most two kinds on a tile ("Supernote plugin · macOS app"); the Projects
list already shows all of them. Write "e‑ink" with a non-breaking hyphen (U+2011).

### 7. Add grain to the ambient glow

What looks wrong: the two glow discs are radial gradients from `--bg-glow` (#2a6f8f) at low
strength to `--bg` (#172630). On an 8-bit panel this dark ramp has few steps, and with the contrast
raised the glow shows about eight concentric rings
([p11](2026-12-01/p11-glow-banding-contrast.jpg), from
[p10](2026-12-01/p10-404-1280-full.jpg)). On a good display at normal contrast the rings
are faint but visible as soft contour lines, most of all on the large empty top of the 404 and
project pages.

Proposed change: lay a monochrome noise tile over `.page-glow`: an inline SVG `feTurbulence`
(`baseFrequency 0.9`, one octave) as a 160 px background tile at `opacity: 0.035`. Grain at that
level breaks the steps without being visible as texture.

### 8. Shorten the page heroes of index pages

What looks weak: the Projects page repeats the home hero at full size. The word "Projects" is
103 px, the subtitle three lines of 22 px, then the pills and a note; the first project row starts
at y = 687 on an 800 px high screen ([p05](2026-12-01/p05-projects-1280-2x.jpg)). About and
404 do the same. The list is the content, and it appears last.

Proposed change: keep the 103 px size for the home headline only. Set page titles at the 64 px h2
step, the subtitle on one or two lines at 18 px, and cut the top padding from 144 px to 96 px. The
first project row then starts about 130 px higher, near y = 550, inside the first screen.

### 9. Tidy the Projects row metadata

What looks weak: the right column of each row stacks every kind, the download count, the stars and
the year as separate right-aligned 14 px lines. Ink Tools has six lines and is 138 px tall; the
others are 113 px. The column has a ragged left edge and reads as a list beside a list
([p06](2026-12-01/p06-projects-1280-full.jpg)).

Proposed change: put the kinds and the counts on one muted 14 px line under the tagline
("Supernote plugin · macOS app · 234 downloads"), and keep only the year in the right column,
aligned to the title's baseline. Every row becomes the same height.

### 10. One icon style for Earlier work

What looks weak: the Earlier list mixes real app icons, coloured letter tiles (A, T, G, S and
others in six hues), a GitHub mark, a map pin, and two rows with no icon at all (Take the Color,
Bouncing Balls), which leave a hole in the icon column
([p07](2026-12-01/p07-earlier-1280-full.jpg)).

Proposed change: give every retired project without a real icon the same letter tile, one colour
(`--surface-strong` with `--text-muted` letter), so the coloured app icons stand out as the real
products. No row without an icon.

### 11. Even out the vertical rhythm on the home page

What looks weak: the gaps between blocks do not follow one rule. At 1280 px: grid to "All projects"
32 px, "All projects" to "Lately" 128 px, "How I work" to "Get in touch" 192 px, and the contact
buttons to the footer 128 px ([p04](2026-12-01/p04-home-1920-full.jpg)). The 192 px gap
after a short list feels like the end of the page.

Proposed change: one section gap, `--space-6` (8 rem, 128 px) between every top-level block, and
`--space-5` between a block and its own closing button.

### 12. Shorten the home eyebrow

What looks weak: "MARTON PAULO, SENIOR FULL STACK ENGINEER AND AI DEVELOPER" is 57 characters of
14 px capitals tracked 0.18 em. Long capital lines read slowly, and at 390 px it wraps to two lines
of different lengths ([p02](2026-12-01/p02-home-390-2x.jpg)).

Proposed change: set it in sentence case at 16 px, tracking 0, in `--text-muted`, or keep the
capitals for "Marton Paulo" alone and put the role in the lede.

## What already works

- The palette: one blue-green room, one aqua accent, warm white headings. Contrast is high where it
  matters (body 10.0:1, headings 14.4:1) and the accent is used for action only.
- Gabarito at 103 px with −0.03 em tracking and `text-wrap: balance` makes a strong, friendly
  headline at every width.
- The floating pill navigation: 54 px tall, its shadow soft, the current item filled. It reads well
  at 390 px.
- The tiles: 28 px corners, saturated gradients, and a layered shadow; the screenshot tiles look
  like product stories.
- The Projects list icons are served at 1x and 2x, so they are sharp at both scales.
- No faux bold: every bold text (titles, row names, buttons) is Gabarito 700 and every body text is
  Figtree 400, the two weights the site loads.

## Compared with the reference and other sites

The reference and the comparison sites were not reachable from the session, so this is from the
reviewer's knowledge of them, not a fresh measurement.

- [seanhalpin.xyz](https://www.seanhalpin.xyz): the structure (dark field, pill navigation, pastel
  tiles) is clearly shared. The reference keeps its tile art consistent within a row and keeps
  prose short and left-aligned; proposals 1 and 4 move this site toward that finish.
- [rauno.me](https://rauno.me) (Rauno Freiberg) and [paco.me](https://paco.me) (Paco Coursey): a
  narrow left-aligned text column of about 40 rem, small headings, and generous but regular space.
  They show how much calm a single measure gives (proposal 1, proposal 11).
- [joshwcomeau.com](https://www.joshwcomeau.com) (Josh Comeau): playful colour on a dark field, and
  every article page has its own illustration and layout. That is the step proposal 3 asks of the
  project pages.

## Issues

| Proposal | Issue                                                                                                                                                   |
| :------- | :------------------------------------------------------------------------------------------------------------------------------------------------------ |
| 1        | [#89](https://github.com/martonpaulo/martonpaulo.github.io/issues/89)                                                                                   |
| 2        | [#90](https://github.com/martonpaulo/martonpaulo.github.io/issues/90)                                                                                   |
| 3        | [#91](https://github.com/martonpaulo/martonpaulo.github.io/issues/91)                                                                                   |
| 4        | [#92](https://github.com/martonpaulo/martonpaulo.github.io/issues/92)                                                                                   |
| 5        | [#93](https://github.com/martonpaulo/martonpaulo.github.io/issues/93)                                                                                   |
| 6        | [#94](https://github.com/martonpaulo/martonpaulo.github.io/issues/94); «e‑ink» in [#87](https://github.com/martonpaulo/martonpaulo.github.io/issues/87) |
| 7        | [#95](https://github.com/martonpaulo/martonpaulo.github.io/issues/95)                                                                                   |
| 8        | [#96](https://github.com/martonpaulo/martonpaulo.github.io/issues/96)                                                                                   |
| 9        | [#97](https://github.com/martonpaulo/martonpaulo.github.io/issues/97)                                                                                   |
| 10       | [#98](https://github.com/martonpaulo/martonpaulo.github.io/issues/98)                                                                                   |
| 11       | [#99](https://github.com/martonpaulo/martonpaulo.github.io/issues/99)                                                                                   |
| 12       | [#100](https://github.com/martonpaulo/martonpaulo.github.io/issues/100)                                                                                 |
