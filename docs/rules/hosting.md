# Hosting rules

How the site reaches visitors, and the GitHub settings that look wrong but are settled. Moved from
`docs/hosting.md` ([#77](https://github.com/martonpaulo/martonpaulo.github.io/issues/77)).

## Contents

- [HST-1: GitHub Pages serves the canonical URL](#hst-1-github-pages-serves-the-canonical-url)
- [HST-2: The DNS records stay off the proxy](#hst-2-the-dns-records-stay-off-the-proxy)
- [HST-3: The policies are meta tags](#hst-3-the-policies-are-meta-tags)
- [HST-4: Validate runs the checks](#hst-4-validate-runs-the-checks)
- [HST-5: Deploy runs only after Validate](#hst-5-deploy-runs-only-after-validate)
- [HST-6: Live reads the site every day](#hst-6-live-reads-the-site-every-day)
- [HST-7: Scan audits the lockfile weekly](#hst-7-scan-audits-the-lockfile-weekly)
- [HST-8: The homepage value is settled](#hst-8-the-homepage-value-is-settled)
- [HST-9: Dependabot proposes updates](#hst-9-dependabot-proposes-updates)
- [HST-10: Main has one ruleset that blocks deletion and force pushes](#hst-10-main-has-one-ruleset-that-blocks-deletion-and-force-pushes)
- [HST-11: Every crawler may read the site](#hst-11-every-crawler-may-read-the-site)
- [HST-12: security.txt names where to report a problem](#hst-12-securitytxt-names-where-to-report-a-problem)

## HST-1: GitHub Pages serves the canonical URL

The canonical URL `https://martonpaulo.com` must be served by GitHub Pages from the `Deploy` workflow; the domain is registered at Hostinger and its DNS is delegated to Cloudflare nameservers, both owner-managed, and nothing in this repository touches them, while since 2026-09-09 each sibling project is served on its own subdomain (`https://<product>.martonpaulo.com/`, one GitHub Pages custom domain per repository).

- status: implemented
- guard: lint
- paths: `.github/workflows/deploy.yml`, `astro.config.ts`
- decision: [#75](https://github.com/martonpaulo/martonpaulo.github.io/issues/75)

## HST-2: The DNS records stay off the proxy

The apex record must be a DNS-only `CNAME` to `martonpaulo.github.io`, off the Cloudflare proxy, so GitHub Pages serves the site with its own certificate and redirects `http://` to HTTPS, because Spanish ISPs block Cloudflare addresses during LaLiga matches and the proxy left the site blank there (owner decision of 2026-11-28 in [martonpaulo/domain#20](https://github.com/martonpaulo/domain/issues/20)); `www.martonpaulo.com` is also a DNS-only `CNAME` to `martonpaulo.github.io`, which GitHub Pages redirects to the apex, since this repository's custom domain is the apex.

- status: implemented
- guard: lint
- paths: `.github/workflows/live.yml`, `scripts/live_build_check.py`
- decision: [#75](https://github.com/martonpaulo/martonpaulo.github.io/issues/75)

## HST-3: The policies are meta tags

GitHub Pages sends no custom header, so the content security policy and the referrer policy must be `meta` tags in `src/layouts/Base.astro`, from `src/lib/policies.ts`, and `pnpm build-check` fails on a page without them; HSTS, `X-Content-Type-Options`, `X-Frame-Options` and CSP `frame-ancestors` cannot be sent from a static page, so the site goes without them.

- status: implemented
- guard: lint
- paths: `src/layouts/Base.astro`, `src/lib/policies.ts`, `scripts/earlier-build-check.mjs`
- decision: [#75](https://github.com/martonpaulo/martonpaulo.github.io/issues/75)

## HST-4: Validate runs the checks

`Validate` must run `check`, `lint`, `test` and the repository text checks on every push and pull request.

- status: implemented
- guard: review
- paths: `.github/workflows/validate.yml`
- decision: [#77](https://github.com/martonpaulo/martonpaulo.github.io/issues/77)

## HST-5: Deploy runs only after Validate

`Deploy` must run only after `Validate` succeeds on `main`, never repeating those checks, and publish on every such run, plus the weekly schedule that keeps the bio's `{years}` and the footer year current; it writes the deployed commit to `/build.txt`, reads the live site back with `scripts/live_build_check.py`, and then, except on the weekly schedule, sends the live sitemap's URLs to IndexNow with `scripts/indexnow.mjs` and the key `public/indexnow.txt` serves, a step whose failure never fails the deploy ([#108](https://github.com/martonpaulo/martonpaulo.github.io/issues/108)).

- status: implemented
- guard: review
- paths: `.github/workflows/deploy.yml`, `scripts/live_build_check.py`, `scripts/indexnow.mjs`, `public/indexnow.txt`
- decision: [#77](https://github.com/martonpaulo/martonpaulo.github.io/issues/77)

## HST-6: Live reads the site every day

`Live` must request uncached paths after each deploy and daily, and fail on any non-2xx answer, because the DNS and Pages settings change without a commit and a cached page hides a refused origin; its `archive` job compares `db/earlier.json` with the archive's folders the same way, since a folder can be added there without a commit here ([#42](https://github.com/martonpaulo/martonpaulo.github.io/issues/42)).

- status: implemented
- guard: review
- paths: `.github/workflows/live.yml`
- decision: [#40](https://github.com/martonpaulo/martonpaulo.github.io/issues/40)

## HST-7: Scan audits the lockfile weekly

`Scan` must run `pnpm audit` over the lockfile each Monday and on demand, because a new advisory arrives without a push; a red run is the report, and the fix is a dependency update or a recorded reason.

- status: implemented
- guard: review
- paths: `.github/workflows/scan.yml`
- decision: [#77](https://github.com/martonpaulo/martonpaulo.github.io/issues/77)

## HST-8: The homepage value is settled

The repository `homepage` is `https://martonpaulo.com` while the Pages API's `html_url` is `http://martonpaulo.com/`, for the certificate reason of rule HST-2; that is the settled state, `homepage` is already correct, and neither value must be "fixed" or reopened as a finding.

- status: implemented
- guard: review
- paths: `.github/workflows/deploy.yml`
- decision: [#75](https://github.com/martonpaulo/martonpaulo.github.io/issues/75)

## HST-9: Dependabot proposes updates

`.github/dependabot.yml` must propose dependency updates weekly, grouped and without major versions, with `dependabot_security_updates` enabled (read back 2026-11-26).

- status: implemented
- guard: review
- paths: `.github/dependabot.yml`
- decision: [#77](https://github.com/martonpaulo/martonpaulo.github.io/issues/77)

## HST-10: Main has one ruleset that blocks deletion and force pushes

`main` must have exactly one ruleset, `protect-default-branch`, which blocks deleting the branch and force pushes and nothing else: the branch policy commits and pushes directly to `main`, and a required status check or pull request rule would refuse every such push, so `pnpm validate` runs before each push and `Validate` runs again on `main`, while secret scanning and push protection are enabled (read back 2026-12-14, [#122](https://github.com/martonpaulo/martonpaulo.github.io/issues/122)).

- status: implemented
- guard: review
- paths: `.github/workflows/validate.yml`
- decision: [#122](https://github.com/martonpaulo/martonpaulo.github.io/issues/122)

## HST-11: Every crawler may read the site

`public/robots.txt` must allow every agent, search crawlers and the agents that fetch a page for a person's question included, and refuse only `/p/`: a crawler blocked by name drops the site from that engine's answers (blocking OAI-SearchBot removes it from ChatGPT search), and search and model training are separate controls, so a later opt-out of training names the training agents only.

- status: implemented
- guard: test
- paths: `public/robots.txt`, `tests/robots.test.mjs`
- decision: [#105](https://github.com/martonpaulo/martonpaulo.github.io/issues/105)

## HST-12: security.txt names where to report a problem

`/.well-known/security.txt` must be generated at build by `src/pages/.well-known/security.txt.ts` from `src/lib/security.ts`, with the public contact address of `db/links.json`, `docs/security.md` as its policy and an `Expires` 180 days after the build, which the weekly Deploy keeps under RFC 9116's one year; Deploy uploads it with `include-hidden-files`, since the Pages artifact leaves dot folders out by default.

- status: implemented
- guard: test
- paths: `src/lib/security.ts`, `src/pages/.well-known/security.txt.ts`, `tests/security-txt.test.mjs`, `.github/workflows/deploy.yml`
- decision: [#119](https://github.com/martonpaulo/martonpaulo.github.io/issues/119)
