# Portfolio

## What it is

Marton Paulo's personal website: a static portfolio that shows who he is, what he has built, and
how to reach him, published at <https://martonpaulo.com>.

## Who it is for

A hiring manager, a recruiter or a team lead who reached the site from LinkedIn, GitHub or one of
Marton's tools, and who must decide whether to contact him. Every page makes the case for hiring
him through the work and its results, and every claim points to something the reader can check
([#62](https://github.com/martonpaulo/martonpaulo.github.io/issues/62)).

## The job

Decide, in a few minutes, whether Marton can do the work a team needs, and reach him. Today that
reader copes with the GitHub profile, which shows every repository with equal weight, and with
LinkedIn, which is generic by design. Neither shows his full stack work and his AI agent work
together. The site presents him as a Senior Full Stack Engineer and AI Developer. Each project
says what it does and one engineering fact a reader can check; AI appears where it is the subject
(the About page, the Workbench project, the home intro once), never as a tag on every project
([#62](https://github.com/martonpaulo/martonpaulo.github.io/issues/62)).

## What it does

- Presents a curated list of projects, each with what it is, what it was built with, when, and
  where to try it or read the code.
- Tells who Marton is in his own voice: bio, a short dated work history (title, employer and years
  of each role, newest first, [#102](https://github.com/martonpaulo/martonpaulo.github.io/issues/102)), current focus, stack, languages spoken, and interests.
- Makes contact one action away: email, LinkedIn and GitHub from every page.
- Is found by search engines and previews well when shared: canonical URLs, titles, descriptions,
  Open Graph and Twitter cards, sitemap, robots, and structured data for a person.
- Loads instantly on any connection and reads well on any screen, from a phone to an ultrawide
  monitor.
- Keeps every word of content in a handful of JSON files under `db/`, so an update is one edit and one push.

## What it will never do

- **Run a backend, CMS, or database.** Directus, Strapi, PostgreSQL on AWS, and Cloudinary were
  all tried and all died or cost money for a site whose content changes a few times a year. The
  content is the `db/` folder in the repository, validated at build time.
- **Translate the copy.** The audience reads English, the owner writes fluently in it, and an
  earlier multilingual version tripled the maintenance of every sentence. Language skills are
  listed as content, not offered as UI.
- **Host a blog.** Writing lives where its readers already are (LinkedIn, Medium). A stale on-site
  blog reads worse than none; `db/` can point to external writing instead.
- **Collect feedback or run forms.** There is no server to receive them. Email is the channel.
- **Set cookies or show a cookie banner.** The site sets none. Analytics, if added later, must be
  cookieless so this stays true.
- **Show an availability badge or a CV download.** The copy argues for hiring through the work
  and its results; an "open to work" line or a CV file goes stale and adds no proof
  ([#62](https://github.com/martonpaulo/martonpaulo.github.io/issues/62)).
- **Make a claim without a source.** Every claim in the copy is backed by shipped work a reader can
  check on the site, its links, the work history on About or LinkedIn: a shipped product, a download
  count, a stack, a degree. The AI claims rest on the agent tooling he built and uses, never on
  a title he has not held or a feature he has not shipped.
- **Serve as a playground for the stack.** Every dependency must earn its place through a visible
  benefit to the reader. The site is the product; the code is a quiet demonstration of care.

## How you know it worked

- A first-time visitor can reach a live project or a contact link from the home page in one click.
- Every page scores 100 in Lighthouse performance, accessibility, best practices, and SEO, checked
  at each release on the home and a project page. Baseline: the previous site scored well on
  performance but shipped a React runtime for static content and had no sitemap or structured data.
- Searching the owner's full name returns the site on the first page. Baseline: unknown, the site
  was down at the time of this rewrite.

## Constraints

- Static output only, hosted on GitHub Pages from the `main` branch, at the custom domain
  `martonpaulo.com`. DNS lives at Hostinger and stays owner-managed.
- No secrets, no environment variables, no runtime services: the build must succeed from a clean
  clone with `pnpm install --frozen-lockfile && pnpm build`.
- One content source, the `db/` folder, with a schema enforced at build time. A malformed entry fails the
  build rather than shipping a broken page.
- Accessible by default: WCAG 2.2 AA contrast, keyboard navigation, reduced-motion respected,
  real HTML semantics.
- English product copy. Code, comments, commits, and documentation in English.

## Accepted evidence gaps

- Accessibility: the markup and the `tests/` invariants are the evidence. The site runs no browser
  automation, so no automated accessibility audit gates a change; Lighthouse is run by hand on the
  home page and a project page, as "How you know it worked" says (recorded 2026-11-26, during the
  baseline alignment of [#21](https://github.com/martonpaulo/martonpaulo.github.io/issues/21)).
