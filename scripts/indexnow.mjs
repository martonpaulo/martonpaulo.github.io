// Tells IndexNow (Bing, and through it Copilot) which pages the live site serves, after a deploy
// (#108). Run by the deploy job once the live site serves the new build.
//
//   node scripts/indexnow.mjs
//
// It reads the site URL from db/site.json and the key from public/indexnow.txt, which the site
// serves at its root, so the key is public by design. It reads the live sitemap index and its
// sitemaps, and posts every listed URL. Exit 0 when IndexNow accepts the list (a 2xx status),
// 1 otherwise. Node's own fetch only.
import { readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";

export const ENDPOINT = "https://api.indexnow.org/indexnow";
export const KEY_PATH = "indexnow.txt";

/** The <loc> values of one sitemap or sitemap index, in order. */
export const locations = (xml) =>
  [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map(([, loc]) => loc.trim());

/** The request body IndexNow takes: only URLs on the site's own host. */
export function payload(siteUrl, key, urls) {
  const { host } = new URL(siteUrl);
  return {
    host,
    key,
    keyLocation: new URL(KEY_PATH, siteUrl).href,
    urlList: [...new Set(urls)].filter((url) => new URL(url).host === host),
  };
}

async function main() {
  const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), "utf8");
  const { url: siteUrl } = JSON.parse(read("db/site.json"));
  const key = read(`public/${KEY_PATH}`).trim();
  const text = async (url) => {
    const response = await fetch(url);
    if (!response.ok) throw new Error(`${url}: HTTP ${response.status}`);
    return response.text();
  };
  const sitemaps = locations(await text(new URL("sitemap-index.xml", siteUrl).href));
  const urls = (await Promise.all(sitemaps.map(text))).flatMap(locations);
  const body = payload(siteUrl, key, urls);
  const response = await fetch(ENDPOINT, {
    method: "POST",
    headers: { "content-type": "application/json; charset=utf-8" },
    body: JSON.stringify(body),
  });
  process.stdout.write(`indexnow: ${body.urlList.length} URLs, HTTP ${response.status}\n`);
  if (!response.ok) process.exit(1);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) await main();
