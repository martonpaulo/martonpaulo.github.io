# What the redesign measured and found

Type: research

Read while the site was rebuilt and published
([#124](https://github.com/martonpaulo/martonpaulo.github.io/issues/124)). The decisions are in
[`decisions.md`](../decisions.md), the reasons in [`design/redesign.md`](../design/redesign.md).

## Contents

- [Speed and quality, live](#speed-and-quality-live)
- [Why pages moved while they loaded](#why-pages-moved-while-they-loaded)
- [Short addresses](#short-addresses)
- [Counting the figures](#counting-the-figures)
- [Facts corrected on the way](#facts-corrected-on-the-way)
- [Not checked](#not-checked)

## Speed and quality, live

Lighthouse 13.0.1 on the published pages, mobile settings, one run each, 2026-12-17, commit `b9f6493`. The four
scores are performance, accessibility, best practices and search.

| Page                      | Scores             |
| :------------------------ | :----------------- |
| `/`                       | 100, 100, 100, 100 |
| `/projects/`              | 100, 100, 100, 100 |
| `/ai/`                    | 99, 100, 100, 100  |
| `/about/`                 | 100, 100, 100, 100 |
| `/projects/meantime/`     | 100, 100, 100, 100 |
| `/macdatepicker/`         | 100, 100, 100, 100 |
| `/workbench/`             | 100, 100, 100, 100 |
| `/projects/batuque/`      | 98, 100, 100, 100  |
| `/projects/trickle-tabs/` | 100, 100, 100, 100 |
| `/delediario/`            | 100, 100, 100, 100 |

All 22 published pages also opened with no error and no sideways scroll, and the old addresses led to the new ones.

## Why pages moved while they loaded

The first publication gave `/projects/meantime/` 87 for performance, with a layout shift of 0.257. A picture with
`width: auto` and a limited height has no size until its file arrives, even with `width` and `height` in the HTML.
The width now comes from the picture's proportion, and `pnpm layout-check` holds back every picture and script and
fails when a page moves. The check failed on about 20 pages of the old build.

## Short addresses

GitHub Pages answers 301 from `martonpaulo.com/<repository>/` to the domain of any public repository with a site of
its own: 13 projects on 2026-12-17. A page here at that address is never served. So those projects live at
`/projects/<slug>/`, and only a project with no site of its own keeps the short address. This limits
[#119](https://github.com/martonpaulo/martonpaulo.github.io/issues/119), which wants one short form for all.

## Counting the figures

`scripts/metrics.mjs` found 29 projects, 7,732 closed issues and 50 Workbench skills on 2026-12-17.

- The skills folder also lists links to skills. Counting every entry gave 98 or 99; only real folders count.
- A release holds checksum and index files. Counting them as downloads made the old figure too high.
- The token must read private repositories, or the totals are too low. The script stops rather than write them.

## Facts corrected on the way

- Trickle Tabs and Moon Uniform are public. The old text said that Trickle Tabs was not published.
- The Trend Micro certificate proves that the workshop was completed, not a placing.
- The old text said that the work at ITX continues. It ended in December 2026.

## Not checked

The sound of Batuque by ear, a real iPhone, and a screen reader. The automatic checks ran in Chromium, WebKit and
Firefox on a Mac.
