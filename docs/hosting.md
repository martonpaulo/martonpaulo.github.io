# Hosting and settled settings

How the site reaches visitors, and the GitHub settings that look wrong but are settled. `AGENTS.md`
sends an agent here before it edits `.github/`.

## Contents

- [The domain and the proxy](#the-domain-and-the-proxy)
- [Workflows](#workflows)
- [Settled settings](#settled-settings)

## The domain and the proxy

- The canonical URL is `https://martonpaulo.com`, served by GitHub Pages from the `Deploy`
  workflow. The domain is registered at Hostinger and its DNS is delegated to Cloudflare
  nameservers; both are owner-managed and nothing in this repository touches them.
- The DNS record is a DNS-only `CNAME` to `martonpaulo.github.io`, off the Cloudflare proxy, so
  GitHub Pages serves the site and its own certificate and redirects `http://` to HTTPS
  ([#75](https://github.com/martonpaulo/martonpaulo.github.io/issues/75), owner decision of
  2026-11-28 in [martonpaulo/domain#20](https://github.com/martonpaulo/domain/issues/20)): Spanish
  ISPs block Cloudflare addresses during LaLiga matches, and the proxy left the site blank there.
- `www.martonpaulo.com` is also a DNS-only `CNAME` to `martonpaulo.github.io`; GitHub Pages
  redirects it to the apex, since this repository's custom domain is the apex.
- GitHub Pages sends no custom header. The content security policy and the referrer policy are
  `meta` tags in `src/layouts/Base.astro`, from `src/lib/policies.ts`, and `pnpm build-check`
  fails on a page without them. HSTS, `X-Content-Type-Options`, `X-Frame-Options` and CSP
  `frame-ancestors` cannot be sent from a static page, so the site goes without them.
- Since 2026-09-09 each sibling project is served on its own subdomain
  (`https://<product>.martonpaulo.com/`, one GitHub Pages custom domain per repository).

## Workflows

- `Validate` runs `check`, `lint`, `test` and the repository text checks on every push and pull
  request.
- `Deploy` runs only after `Validate` succeeds on `main`, never repeating those checks, and
  publishes on every such run, plus the weekly schedule that keeps the bio's `{years}` and the
  footer year current. It writes the deployed commit to `/build.txt` and its last step reads the
  live site back with `scripts/live_build_check.py`.
- `Live` requests uncached paths after each deploy and daily, and fails on any non-2xx answer: the
  DNS and Pages settings change without a commit, and a cached page hides a refused origin.
  Its `archive` job compares `db/earlier.json` with the archive's folders the same way, since a
  folder can be added there without a commit here
  ([#42](https://github.com/martonpaulo/martonpaulo.github.io/issues/42)).
- `Scan` runs `pnpm audit` over the lockfile each Monday and on demand, because a new advisory
  arrives without a push. A red run is the report; the fix is a dependency update or a recorded
  reason.

## Settled settings

- `homepage` is `https://martonpaulo.com` while the Pages API's `html_url` is
  `http://martonpaulo.com/`, for the certificate reason above. That is the settled state;
  `homepage` is already correct, so do not "fix" either value and do not reopen it as a finding.
- Dependency updates come from `.github/dependabot.yml` (weekly, grouped, no major versions), and
  `dependabot_security_updates` is enabled (read back 2026-11-26).
- `main` has no branch protection and no ruleset. The branch policy commits and pushes directly to
  `main`, and a required status check would refuse every such push; `pnpm validate` runs before each
  push, and `Validate` runs again on `main`. Secret scanning and push protection are enabled (read
  back 2026-11-26).
