// Two ways to show a built site to a browser, for the scripts that render it:
//
// - serveDist: a local http server on a free port (scripts/layout-check.mjs, scripts/state-check.mjs);
// - routeDist: answers every request to an https origin from the build inside one Playwright
//   context (scripts/engines-check.mjs), so the page runs under https as it does live. WebKit applies
//   the page's `upgrade-insecure-requests` to a plain http server and loads no image there (#81).
import { createReadStream, existsSync, readFileSync, statSync } from "node:fs";
import { createServer } from "node:http";
import { extname, join, normalize } from "node:path";

const HOST = "127.0.0.1";
const LOCAL = `http://${HOST}`;
/** The https origin routeDist answers; `.test` is reserved and never resolves to a real host. */
export const ROUTED_ORIGIN = "https://portfolio.test";
const HTTP = { ok: 200, notFound: 404 };
const TYPES = {
  ".html": "text/html",
  ".css": "text/css",
  ".js": "text/javascript",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".webp": "image/webp",
  ".avif": "image/avif",
  ".woff2": "font/woff2",
  ".json": "application/json",
  ".m4a": "audio/mp4",
};

/** The content type a file is served with. */
export const contentType = (file) => TYPES[extname(file)] ?? "application/octet-stream";

/** The file of `dist` a URL path names, a folder's `index.html` for a folder, or undefined. */
export function distFile(dist, pathname) {
  let file = join(dist, normalize(decodeURIComponent(pathname)));
  if (existsSync(file) && statSync(file).isDirectory()) file = join(file, "index.html");
  return existsSync(file) ? file : undefined;
}

/** Serves `dist` and resolves to its origin and a close function. */
export async function serveDist(dist) {
  const server = createServer((request, response) => {
    const file = distFile(dist, new URL(request.url, LOCAL).pathname);
    if (!file) {
      response.writeHead(HTTP.notFound).end();
      return;
    }
    response.writeHead(HTTP.ok, { "content-type": contentType(file) });
    createReadStream(file).pipe(response);
  });
  await new Promise((resolve) => server.listen(0, HOST, resolve));
  return { origin: `${LOCAL}:${server.address().port}`, close: () => server.close() };
}

/**
 * Answers every request `context` makes to ROUTED_ORIGIN from `dist`, and aborts every other one,
 * so nothing leaves the machine; resolves to the origin to open pages at.
 */
export async function routeDist(context, dist) {
  await context.route("**/*", (route) => {
    const url = new URL(route.request().url());
    if (url.origin !== ROUTED_ORIGIN) return route.abort();
    const file = distFile(dist, url.pathname);
    if (!file) return route.fulfill({ status: HTTP.notFound });
    return route.fulfill({
      status: HTTP.ok,
      contentType: contentType(file),
      body: readFileSync(file),
    });
  });
  return ROUTED_ORIGIN;
}
