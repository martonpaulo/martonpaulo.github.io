import type { CollectionEntry } from "astro:content";

export type Copy = CollectionEntry<"copy">["data"];

/** Replaces `{name}` placeholders in a copy string with the given values. */
export function fill(template: string, values: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (match, key: string) =>
    key in values ? String(values[key]) : match,
  );
}

/** Lowercases only the first letter, so "macOS apps" becomes "macOS apps" mid-sentence and "Web apps" becomes "web apps". */
export function lowerFirst(text: string): string {
  return text.charAt(0).toLowerCase() + text.slice(1);
}

/** "a, b and c": the stack as a sentence reads it, in the site's British style (no serial comma). */
export function listOf(items: readonly string[]): string {
  return new Intl.ListFormat("en-GB", { style: "long", type: "conjunction" }).format(items);
}

/**
 * What separates several items in one label: a comma, so a label reads as words, never as
 * decoration (#61). The one owner of the separator; every label joins its items with it.
 */
export const LABEL_SEPARATOR = ", ";

/** "a, b, c": several items of one label, joined by {@link LABEL_SEPARATOR}. */
export function labelOf(items: readonly string[]): string {
  return items.join(LABEL_SEPARATOR);
}

/**
 * A title-case phrase in sentence case (#100): "Senior Full Stack Engineer and AI Developer" becomes
 * "senior full stack engineer and AI developer". A word written all in capitals, such as AI, keeps
 * them, since it is an acronym, not a capitalised word.
 */
export function sentenceCase(phrase: string): string {
  return phrase
    .split(" ")
    .map((word) => (word.length > 1 && word === word.toUpperCase() ? word : word.toLowerCase()))
    .join(" ");
}

/** One run of a text: plain, or a phrase to highlight. */
export interface Run {
  text: string;
  mark: boolean;
}

/**
 * `text` cut into runs, each phrase of `marks` a highlighted run of its own (#56). A phrase the text
 * does not hold throws, so a copy edit can never drop a highlight without the build saying so.
 */
export function markRuns(text: string, marks: string[]): Run[] {
  const found = marks
    .map((phrase) => {
      const at = text.indexOf(phrase);
      if (at < 0) throw new Error(`the highlighted phrase "${phrase}" is not in "${text}"`);
      return { at, end: at + phrase.length };
    })
    .sort((a, b) => a.at - b.at);
  const runs: Run[] = [];
  let from = 0;
  for (const { at, end } of found) {
    if (at < from) throw new Error(`two highlighted phrases overlap in "${text}"`);
    if (at > from) runs.push({ text: text.slice(from, at), mark: false });
    runs.push({ text: text.slice(at, end), mark: true });
    from = end;
  }
  if (from < text.length) runs.push({ text: text.slice(from), mark: false });
  return runs;
}

/**
 * The About page's search description. The role is filled in as written, never lowercased, so
 * "AI Developer" never reads "ai developer" (#62).
 */
export function aboutDescription(
  template: string,
  person: { name: string; role: string; location: string },
): string {
  return fill(template, { name: person.name, role: person.role, location: person.location });
}

/** One piece of a text: a hyphenated word kept whole, or the text between such words. */
export interface TextPart {
  text: string;
  whole: boolean;
}

/**
 * Splits a text around its hyphenated words («e-ink», «command-line»), so each can be kept on one
 * line: a browser breaks a line after a hyphen, which left «e-» and «ink» on two lines (#87).
 */
export function hyphenatedParts(text: string): TextPart[] {
  const parts: TextPart[] = [];
  let at = 0;
  for (const match of text.matchAll(/[\p{L}\p{N}]+(?:-[\p{L}\p{N}]+)+/gu)) {
    if (match.index > at) parts.push({ text: text.slice(at, match.index), whole: false });
    parts.push({ text: match[0], whole: true });
    at = match.index + match[0].length;
  }
  if (at < text.length) parts.push({ text: text.slice(at), whole: false });
  return parts;
}
