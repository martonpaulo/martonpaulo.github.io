import type { CollectionEntry } from "astro:content";

import { fill } from "./copy";
import { shortMonth } from "./dates";

export type Person = CollectionEntry<"person">["data"];
export type Role = Person["work"][number];

const MONTHS_IN_YEAR = 12;

/**
 * Whole years worked since `careerStart`, counted on the date of the build.
 * The site is static, so the number moves only when it is rebuilt: the deploy
 * workflow rebuilds on a schedule for that reason.
 */
export function yearsWorked(person: Pick<Person, "careerStart">, today = new Date()): number {
  const [year, month] = person.careerStart.split("-").map(Number) as [number, number];
  const months =
    (today.getUTCFullYear() - year) * MONTHS_IN_YEAR + (today.getUTCMonth() + 1 - month);
  return Math.floor(months / MONTHS_IN_YEAR);
}

/** The bio with `{years}` filled in as a numeral ("6 years"), by the owner's preference. */
export function bioParagraphs(person: Person, today = new Date()): string[] {
  const years = yearsWorked(person, today);
  return person.bio.map((paragraph) => fill(paragraph, { years }));
}

/**
 * When a role ran: "Apr 2025 to Dec 2026", or "Apr 2025 to now" while it runs. A month never parts
 * from its year at the end of a line.
 */
export function rolePeriod(
  role: Role,
  copy: { workPeriod: string; workNow: string },
  locale: string,
): string {
  const month = (yearMonth: string) => shortMonth(yearMonth, locale).replace(" ", "\u00a0");
  return fill(copy.workPeriod, {
    from: month(role.from),
    to: role.to ? month(role.to) : copy.workNow,
  });
}

/** The role that has no end month yet, the Person node's employer. */
export function currentRole(person: Person): Role | undefined {
  return person.work.find((role) => !role.to);
}
