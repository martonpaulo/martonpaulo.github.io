// A table as Markdown, CSV or JSON, and back (#124). No DOM, so `node --test` loads this file
// directly. The messages for a text that is not a table come from db/demos.json, through the caller.

export type Table = string[][];
export type Format = "Markdown" | "CSV" | "JSON";
export const FORMATS: readonly Format[] = ["Markdown", "CSV", "JSON"];

/** What a text can lack, by the name of its message in db/demos.json. */
export type Problem = "dashes" | "json" | "list" | "size" | "cells";

/** A text that is not a table this small version can hold. */
export class TableProblem extends Error {
  readonly problem: Problem;
  readonly columns: number;

  constructor(problem: Problem, columns = 0) {
    super(problem);
    this.problem = problem;
    this.columns = columns;
  }
}

export const MAX_COLUMNS = 6;
/** Rows of content, without the row of titles. */
export const MAX_ROWS = 8;
/** Markdown asks for at least three dashes under a title. */
const MIN_DASHES = 3;

function toMarkdown(table: Table): string {
  const widths = table[0]!.map((_, column) =>
    Math.max(MIN_DASHES, ...table.map((row) => row[column]!.length)),
  );
  const line = (cells: string[]) =>
    `| ${cells.map((cell, column) => cell.replaceAll("|", "\\|").padEnd(widths[column]!)).join(" | ")} |`;
  const [titles, ...rows] = table;
  return [line(titles!), line(widths.map((width) => "-".repeat(width))), ...rows.map(line)].join(
    "\n",
  );
}

const csvCell = (cell: string) => (/[",\n]/.test(cell) ? `"${cell.replaceAll('"', '""')}"` : cell);

function toJson(table: Table): string {
  const [titles, ...rows] = table;
  const objects = rows.map((row) =>
    Object.fromEntries(row.map((cell, column) => [titles![column]!, cell])),
  );
  return JSON.stringify(objects, null, 2);
}

function fromMarkdown(text: string): Table {
  const rows = lines(text).map((line) =>
    line
      .trim()
      .replace(/^\||\|$/g, "")
      .split(/(?<!\\)\|/)
      .map((cell) => cell.trim().replaceAll("\\|", "|")),
  );
  const [titles, dashes, ...rest] = rows;
  if (!dashes?.every((cell) => /^:?-+:?$/.test(cell))) throw new TableProblem("dashes");
  return [titles!, ...rest];
}

/** One line of CSV. A quoted cell keeps its commas, and "" inside it is one quote. */
function csvRow(line: string): string[] {
  const cells = [""];
  let quoted = false;
  for (let index = 0; index < line.length; index++) {
    const character = line[index]!;
    if (character === '"' && quoted && line[index + 1] === '"') {
      cells[cells.length - 1] += character;
      index++;
    } else if (character === '"') quoted = !quoted;
    else if (character === "," && !quoted) cells.push("");
    else cells[cells.length - 1] += character;
  }
  return cells;
}

function fromJson(text: string): Table {
  let value: unknown;
  try {
    value = JSON.parse(text);
  } catch {
    throw new TableProblem("json");
  }
  const isRow = (row: unknown): row is Record<string, unknown> =>
    typeof row === "object" && row !== null && !Array.isArray(row);
  if (!Array.isArray(value) || value.length === 0 || !value.every(isRow)) {
    throw new TableProblem("list");
  }
  const titles = Object.keys(value[0]!);
  return [titles, ...value.map((row) => titles.map((title) => String(row[title] ?? "")))];
}

const lines = (text: string) => text.trim().split("\n");

/** The table written in a format. */
export function toText(table: Table, format: Format): string {
  if (format === "Markdown") return toMarkdown(table);
  if (format === "CSV") return table.map((row) => row.map(csvCell).join(",")).join("\n");
  return toJson(table);
}

/** The table a text holds. Throws a TableProblem that names what is missing. */
export function fromText(text: string, format: Format): Table {
  let table: Table;
  if (format === "Markdown") table = fromMarkdown(text);
  else if (format === "CSV") table = lines(text).map(csvRow);
  else table = fromJson(text);
  const columns = table[0]!.length;
  if (columns > MAX_COLUMNS || table.length > MAX_ROWS + 1) throw new TableProblem("size");
  if (table.some((row) => row.length !== columns)) throw new TableProblem("cells", columns);
  return table;
}
