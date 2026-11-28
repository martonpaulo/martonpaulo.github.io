/**
 * The policies every page carries in its own <head>, since GitHub Pages sends no custom header
 * and the site is served off the Cloudflare proxy (#75). The policy is the one the proxy sent
 * (#47), measured to block nothing the site uses: every script is application/ld+json data,
 * and every font, image and stylesheet comes from the site itself. `frame-ancestors` is left
 * out because a meta policy cannot carry it.
 */
export const CONTENT_SECURITY_POLICY = [
  "default-src 'self'",
  "script-src 'none'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data:",
  "font-src 'self'",
  "connect-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'none'",
  "upgrade-insecure-requests",
].join("; ");

export const REFERRER_POLICY = "strict-origin-when-cross-origin";
