import { choose } from "../demos/dom";

// Shows the answer to the need the visitor picks in the opening of the home page (#124).
for (const stage of document.querySelectorAll<HTMLElement>("[data-stage]")) {
  const needs = [...stage.querySelectorAll<HTMLElement>("[data-need]")];
  const answers = stage.querySelectorAll<HTMLElement>("[data-answer]");
  for (const need of needs) {
    need.addEventListener("click", () => {
      choose(needs, need);
      for (const answer of answers) {
        answer.hidden = answer.dataset["answer"] !== need.dataset["need"];
      }
    });
  }
}
