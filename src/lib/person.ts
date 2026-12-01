import type { CollectionEntry } from "astro:content";

import { fill, LABEL_SEPARATOR } from "./copy";

type Person = CollectionEntry<"person">["data"];

/**
 * Whole years worked since `careerStart`, counted on the date of the build.
 * The site is static, so the number moves only when it is rebuilt: the deploy
 * workflow rebuilds on a monthly schedule for that reason.
 */
export function yearsWorked(person: Person, today = new Date()): number {
  const [year, month] = person.careerStart.split("-").map(Number) as [number, number];
  const months = (today.getUTCFullYear() - year) * 12 + (today.getUTCMonth() + 1 - month);
  return Math.floor(months / 12);
}

/** The bio with `{years}` filled in as a numeral ("6 years"), by the owner's preference. */
export function bioParagraphs(person: Person, today = new Date()): string[] {
  const years = yearsWorked(person, today);
  return person.bio.map((paragraph) => fill(paragraph, { years }));
}

/** The stack groups as label/value rows for a definition list. */
export function stackRows(person: Person) {
  return person.stack.map((group) => ({ term: group.group, value: group.items.join(", ") }));
}

/**
 * The languages as label/value rows: how well it is spoken, the CEFR band that
 * says the same thing in a scale anyone can compare, and the exam that
 * certifies it when one was sat.
 */
export function languageRows(person: Person) {
  return person.languages.map((language) => ({
    term: language.name,
    value: [language.level, language.cefr, language.certificate]
      .filter(Boolean)
      .join(LABEL_SEPARATOR),
  }));
}

/** The home intro and its highlighted phrases with `{years}` filled in, as the bio fills it (#62). */
export function introWithYears(person: Person, today = new Date()) {
  const years = yearsWorked(person, today);
  return {
    intro: fill(person.intro, { years }),
    marks: person.introMarks.map((mark) => fill(mark, { years })),
  };
}

type Role = Person["work"][number];
type WorkCopy = Pick<
  CollectionEntry<"copy">["data"]["about"],
  "workRole" | "workEmployerNote" | "workPeriod" | "workNow"
>;

/** The years a role ran: "2023 to 2024", "2022" within one year, or "2025 to now" while it runs. */
export function workYears(role: Role, copy: WorkCopy): string {
  const [from] = role.from.split("-");
  const [to] = role.to?.split("-") ?? [copy.workNow];
  return from === to ? from! : fill(copy.workPeriod, { from: from!, to: to! });
}

/** The work history as label/value rows, newest first as `db/person.json` keeps it (#102). */
export function workRows(person: Person, copy: WorkCopy) {
  return person.work.map((role) => ({
    term: workYears(role, copy),
    value: fill(copy.workRole, {
      title: role.title,
      employer: role.employerNote
        ? fill(copy.workEmployerNote, { employer: role.employer, note: role.employerNote })
        : role.employer,
      summary: role.summary,
    }),
  }));
}

/** The role that has no end month yet, the Person node's employer. */
export function currentRole(person: Person): Role | undefined {
  return person.work.find((role) => !role.to);
}
