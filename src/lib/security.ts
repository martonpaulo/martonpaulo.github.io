// /.well-known/security.txt (RFC 9116): where to report a security problem with the site
// (martonpaulo/workbench url-standard.md, #119).

/** RFC 9116 wants Expires less than a year ahead; Deploy rebuilds weekly, so 180 days stays fresh. */
export const SECURITY_TXT_DAYS = 180;

const DAY_MS = 24 * 60 * 60 * 1000;

export interface SecurityTxtInput {
  /** The site's origin, such as https://martonpaulo.com. */
  siteUrl: string;
  /** The public contact link, a mailto: URL. */
  contact: string;
  /** The page that states the site's security answers. */
  policy: string;
  /** The build time. */
  now: Date;
}

/** The file's text, one field per line, as RFC 9116 section 2 writes it. */
export function securityTxt({ siteUrl, contact, policy, now }: SecurityTxtInput): string {
  if (!contact.startsWith("mailto:"))
    throw new Error(`security.txt: contact ${contact} is not a mailto: URL`);
  const expires = new Date(now.getTime() + SECURITY_TXT_DAYS * DAY_MS);
  expires.setUTCMilliseconds(0);
  return [
    `Contact: ${contact}`,
    `Expires: ${expires.toISOString().replace(".000Z", "Z")}`,
    `Policy: ${policy}`,
    `Canonical: ${new URL("/.well-known/security.txt", siteUrl).href}`,
    "Preferred-Languages: en",
    "",
  ].join("\n");
}
