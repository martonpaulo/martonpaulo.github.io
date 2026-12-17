// Sorts the Projects table by the column whose title is pressed (#124): names from A, closed issues
// from the most. The rows already carry both values, so nothing is loaded.
type Column = "name" | "closed";

const compare: Record<Column, (a: HTMLElement, b: HTMLElement) => number> = {
  name: (a, b) => a.dataset["name"]!.localeCompare(b.dataset["name"]!),
  closed: (a, b) => Number(b.dataset["closed"]) - Number(a.dataset["closed"]),
};
const direction: Record<Column, string> = { name: "ascending", closed: "descending" };

for (const table of document.querySelectorAll<HTMLTableElement>("[data-project-table]")) {
  const body = table.tBodies[0]!;
  const titles = table.querySelectorAll<HTMLElement>("th[data-sort]");
  for (const title of titles) {
    const column = title.dataset["sort"] as Column;
    title.querySelector("button")!.addEventListener("click", () => {
      body.append(...[...body.rows].sort(compare[column]));
      for (const other of titles) other.removeAttribute("aria-sort");
      title.setAttribute("aria-sort", direction[column]);
    });
  }
}
