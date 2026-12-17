import { tabelo as words } from "../../db/demos.json";
import { fill } from "../lib/copy";
import { choose, element, mount, part, parts } from "./dom";
import {
  FORMATS,
  fromText,
  MAX_COLUMNS,
  MAX_ROWS,
  type Table,
  TableProblem,
  toText,
} from "./table-text";

mount("tabelo", (root) => {
  const grid = part<HTMLTableElement>(root, "grid");
  const text = part<HTMLTextAreaElement>(root, "text");
  const problem = part(root, "problem");
  const buttons = parts(root, "format");
  let table: Table = words.table.map((row) => [...row]);
  let format = FORMATS[0]!;

  const label = (row: number, column: number) =>
    row === 0
      ? fill(words.columnTitle, { column: column + 1 })
      : fill(words.cell, { row, column: table[0]![column]! });

  const drawText = () => {
    text.value = toText(table, format);
    problem.textContent = "";
  };
  const drawGrid = () => {
    grid.replaceChildren(
      ...table.map((cells, row) =>
        element(
          "tr",
          {},
          ...cells.map((value, column) => {
            const input = element("input", { value, "aria-label": label(row, column) });
            input.addEventListener("input", () => {
              table[row]![column] = input.value;
              drawText();
            });
            return element(row === 0 ? "th" : "td", {}, input);
          }),
        ),
      ),
    );
  };

  text.addEventListener("input", () => {
    try {
      table = fromText(text.value, format);
      drawGrid();
      problem.textContent = "";
    } catch (error) {
      if (!(error instanceof TableProblem)) throw error;
      problem.textContent = fill(words.errors[error.problem], {
        columns: error.columns || MAX_COLUMNS,
        rows: MAX_ROWS,
      });
    }
  });
  for (const [index, button] of buttons.entries()) {
    button.addEventListener("click", () => {
      choose(buttons, button);
      format = FORMATS[index]!;
      drawText();
    });
  }
  drawGrid();
  drawText();
});
