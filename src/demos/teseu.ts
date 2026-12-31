import { teseu as words } from "../../db/demos.json";
import { choose, mount, part, parts } from "./dom";

mount("teseu", (root) => {
  const buttons = parts(root, "change");
  const answers = parts(root, "answer");
  const ship = part(root, "ship");

  const replace = (id: string) => {
    const index = words.changes.findIndex((change) => change.id === id);
    const change = words.changes[index]!;
    choose(buttons, buttons[index]!);
    ship.dataset.replaced = id;
    for (const [order, answer] of answers.entries()) {
      answer.classList.toggle("is-shown", order === index);
    }
    part(root, "says").textContent = [change.title, change.changes, change.stays].join(" ");
  };

  for (const button of buttons) {
    button.addEventListener("click", () => replace(button.dataset.change!));
  }
  // A part of the drawing chooses the change that replaces it; the buttons do the same by keyboard.
  ship.addEventListener("click", ({ target }) => {
    const piece = (target as Element).closest<SVGElement>("[data-choose]");
    if (piece) replace(piece.dataset.choose!);
  });
});
