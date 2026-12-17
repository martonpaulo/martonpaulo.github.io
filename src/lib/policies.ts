/**
 * The policies every page carries in its own <head>, since GitHub Pages sends no custom header
 * and the site is served off the Cloudflare proxy (#75). The policy is the one the proxy sent
 * (#47), and it lets in only files of the site itself: the scripts of the small versions of the
 * projects (#124), and every font, image, sound and stylesheet. No script may be inline. `frame-ancestors` is left
 * out because a meta policy cannot carry it.
 */
export const CONTENT_SECURITY_POLICY = [
  "default-src 'self'",
  "script-src 'self'",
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
