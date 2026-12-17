import type { CollectionEntry } from "astro:content";

export type Copy = CollectionEntry<"copy">["data"];

/** Replaces `{name}` placeholders in a copy string with the given values. */
export function fill(template: string, values: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (match, key: string) =>
    key in values ? String(values[key]) : match,
  );
}

/** "a, b, and c": the stack as a sentence reads it, in American English. */
export function listOf(items: readonly string[]): string {
  return new Intl.ListFormat("en-US", { style: "long", type: "conjunction" }).format(items);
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
