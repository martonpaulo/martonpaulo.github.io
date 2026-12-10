import type { APIRoute } from "astro";

import { getLinks, getSite } from "../../lib/db";
import { securityTxt } from "../../lib/security";

export const GET: APIRoute = async () => {
  const [site, links] = await Promise.all([getSite(), getLinks()]);
  const email = links.find((link) => link.id === "email");
  if (!email) throw new Error("db/links.json has no email link for security.txt");
  const text = securityTxt({
    siteUrl: site.url,
    contact: email.url,
    policy: `${site.repository}/blob/main/docs/security.md`,
    now: new Date(),
  });
  return new Response(text, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
};
