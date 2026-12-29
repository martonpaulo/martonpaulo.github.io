<!-- header:start: written by readme_header.py from product.json; never edit by hand -->

<div align="center">

<img src="design/social-card/social-card.jpg" width="100%" alt="The share image of martonpaulo.com: Marton Paulo, I build the whole product, his role, and real screens of Panoram, Batuque, Meantime and Country Badge">

# Portfolio

Marton Paulo's personal site: a static portfolio of projects, skills and contact links, built with Astro from a few JSON files.

<a href="https://martonpaulo.com/"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/readme/header/open-in-your-browser-dark.svg"><img src="docs/readme/header/open-in-your-browser-light.svg" height="66" align="middle" alt="Open in your Browser"></picture></a>

<a href="https://github.com/martonpaulo/martonpaulo.github.io/actions/workflows/validate.yml"><img src="https://img.shields.io/github/actions/workflow/status/martonpaulo/martonpaulo.github.io/validate.yml?branch=main&amp;style=flat&amp;labelColor=30363d&amp;label=validate" height="20" alt="validate"></a>
<a href="https://github.com/martonpaulo/martonpaulo.github.io/actions/workflows/deploy.yml"><img src="https://img.shields.io/github/actions/workflow/status/martonpaulo/martonpaulo.github.io/deploy.yml?branch=main&amp;style=flat&amp;labelColor=30363d&amp;label=deploy" height="20" alt="deploy"></a>

</div>

<!-- header:end -->

This is the **personal site and portfolio** of Marton Paulo, senior full-stack developer: the
projects, the bio, the skills and the links, each with its own page. Every word a visitor reads
comes from **a few JSON files in `db/`**, validated against a schema at build time, so adding a
project is editing data rather than writing markup.

It is built with [Astro](https://astro.build) and published to GitHub Pages when a build input
changes on `main`. There is **no backend, no database and no cookie**. Every word is in the HTML;
the only scripts are the **small versions of the products** a visitor can try, each loaded on its own
page. The share image is rendered once per build with satori and resvg.

---

<br />

## 🌱 Quick Start

Requires **Node.js 22.12 or newer** (even majors only) and pnpm, which `corepack enable` provides at the version `package.json` names.

```bash
git clone https://github.com/martonpaulo/martonpaulo.github.io.git
cd martonpaulo.github.io
pnpm install --frozen-lockfile
pnpm dev
```

[http://localhost:4321](http://localhost:4321)

Content lives in `db/`: the daily routine is editing one JSON file there, then running `pnpm validate` before committing.

TypeScript stays on major 6 until `astro check` supports 7.

<br />

## 🛠 Commands

| Command         | What it does                                                                                                                                                                         |
| --------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `pnpm validate` | Runs the full gate before a commit: `check`, `lint`, `test`, the archive and kinds checks, `build`, then the build, text-width, layout, small-version and state checks over `dist/`. |
| `pnpm dev`      | Starts the Astro dev server at `http://localhost:4321`.                                                                                                                              |
| `pnpm build`    | Builds the whole site, sitemap, redirects and share images into `dist/`.                                                                                                             |
| `pnpm preview`  | Serves the built `dist/` locally.                                                                                                                                                    |
| `pnpm check`    | Checks types, and every file in `db/` against its schema.                                                                                                                            |
| `pnpm lint`     | Runs ESLint, then Prettier in check mode.                                                                                                                                            |
| `pnpm format`   | Rewrites every file with Prettier.                                                                                                                                                   |
| `pnpm test`     | Runs Node's test runner over `tests/`, covering invariants the schema cannot express.                                                                                                |
| `pnpm card-art` | Draws the projects' pictures again from their social cards.                                                                                                                          |

---

<br />

## I want to…

| I want to…                             | Do this                                                                                                                                                                                           |
| :------------------------------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Add or edit a project, the bio, a link | Edit `db/projects.json`, `db/person.json` or `db/links.json`; labels live in `db/copy.json`. The shape is enforced by `src/content.config.ts`; a wrong value fails the build.                     |
| Put a project on the home page         | Name its slug in `home.cards` or `home.more` of `db/copy.json`.                                                                                                                                   |
| Add a project                          | Add it to `db/projects.json` with its `page`, its picture in `src/assets/art/`, its card in `src/assets/cards/`, and its small version in `src/demos/` with a check in `scripts/demos-check.mjs`. |
| Count the numbers again                | `GH_TOKEN=… node scripts/metrics.mjs` writes `db/figures.json` and each project's `metrics`; `node scripts/figures-refresh.mjs` also validates and publishes them when a number changed.          |
| Give a project a short link            | Every project with a `live` URL already answers at `/p/<slug>/`.                                                                                                                                  |
| Change a colour, font or spacing       | Read `docs/design-system.md`, then change the token in `src/styles/tokens.scss`.                                                                                                                  |
| Run everything CI runs                 | `pnpm validate`                                                                                                                                                                                   |
| Check the share images                 | `pnpm build`, then look in `dist/og/`.                                                                                                                                                            |

<br />

## How it is put together

| Where                          | What it owns                                                                                                                                |
| :----------------------------- | :------------------------------------------------------------------------------------------------------------------------------------------ |
| `db/`                          | Every word of content and interface copy, one JSON file per collection                                                                      |
| `src/content.config.ts`        | The collections and schemas over `db/`                                                                                                      |
| `src/lib/`                     | Typed readers and the logic pages call: projects, navigation, seo, copy                                                                     |
| `src/layouts/Base.astro`       | The `<head>`: title, description, canonical, Open Graph, JSON-LD, fonts                                                                     |
| `src/components/`              | One `.astro` (markup) beside one `.scss` (style) per component                                                                              |
| `src/styles/`                  | Tokens, element defaults, utilities, motion, the breakpoint mixin, page styles                                                              |
| `src/demos/`                   | The small version of each product: markup, style, script                                                                                    |
| `src/pages/`                   | index, projects, ai, about, a page per project, 404                                                                                         |
| `src/pages/social-card.jpg.ts` | The one share image, rendered with satori and resvg                                                                                         |
| `src/assets/`                  | Each project's picture, share card and icon                                                                                                 |
| `docs/`                        | `rules/` (the rules the code follows), `product.md` (what the site is for and will never do) and `design-system.md` (what each token means) |

<br />

## Validation

| Command         | Checks                                                                                                            |
| :-------------- | :---------------------------------------------------------------------------------------------------------------- |
| `pnpm check`    | Types, and every file in `db/` against its schema                                                                 |
| `pnpm lint`     | ESLint and Prettier                                                                                               |
| `pnpm test`     | Invariants the schema cannot express: unique slugs, a page per project, the owner's current list, readable colors |
| `pnpm build`    | The whole site, sitemap, redirects and share images into `dist/`                                                  |
| `pnpm validate` | All of the above, in that order                                                                                   |

Two workflows run on GitHub:

- **Validate** runs the cheap checks (check, lint and test) on every push and pull request,
  because linting and formatting read files the site never serves.
- **Deploy** waits for Validate to succeed on `main` and never repeats those checks; it builds,
  uploads the Pages artifact and deploys, on every successful run.

A monthly scheduled run goes straight to Deploy, because two facts on the site age without a
commit: the years worked in the bio, counted from `careerStart` in `db/person.json`, and the year
in the footer.

[CONTRIBUTING.md](CONTRIBUTING.md) has the rest: how to report a bug, and the branch and commit
conventions.

<br />

## Security and privacy

The site is static HTML and CSS with a few small scripts of its own. It sets no cookies, runs no analytics, loads fonts from its own
origin, and makes no request to a third party from the visitor's browser.

---

<br />

## Limitations

- Content is one JSON file by design. See `docs/product.md` for what the site will never do and
  why: no CMS, no translations, no blog, no forms.
- The share image renders once at build time.
- The custom domain is registered at Hostinger and its DNS is served by Cloudflare, both managed
  outside this repository. The record is DNS-only, so GitHub Pages serves the site with its own
  certificate. GitHub Pages sends no custom header: the content security and referrer policies are
  `meta` tags, and the HSTS, content-type and frame headers are not sent (`docs/rules/hosting.md`).

<br />

## License and attribution

[MIT](LICENSE) © 2026 Marton Paulo.

Type set in Funnel Display and Funnel Sans, both under the SIL Open Font License and loaded
through Fontsource. The other credits are in [NOTICE.md](NOTICE.md).
