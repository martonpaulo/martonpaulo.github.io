import { delediario as words } from "../../db/demos.json";
import { fill } from "../lib/copy";
import { element, mount, part } from "./dom";

const { questions } = words;
const everyQuestion = () => questions.map((_, index) => index);

mount("delediario", (root) => {
  const phone = part(root, "phone");
  const says = part(root, "says");
  let queue = everyQuestion();
  let learned = 0;

  const button = (text: string, look: string, act: () => void) => {
    const made = element("button", { type: "button", class: look }, text);
    made.addEventListener("click", act);
    return made;
  };
  const head = (done?: string) =>
    element(
      "p",
      { class: "exam__head" },
      words.review,
      ...(done ? [element("span", {}, done)] : []),
    );

  const finish = () => {
    phone.replaceChildren(
      head(),
      element("p", { class: "exam__sentence" }, words.finished),
      button(words.again, "button button--primary", () => {
        queue = everyQuestion();
        learned = 0;
        says.textContent = "";
        draw(true);
      }),
    );
  };
  const ask = (index: number) => {
    const { before, after, options, why } = questions[index]!;
    // The right answer is the first in the data. Its place changes with the question and the try.
    const shift = index * 2 + queue.length + 1;
    const shuffled = options.map((_, place) => options[(place + shift) % options.length]!);
    const answer = (option: string) => {
      const right = option === options[0];
      queue = right ? queue.slice(1) : [...queue.slice(1), index];
      if (right) learned++;
      says.textContent = right ? fill(words.right, { why }) : words.wrong;
      draw(true);
    };
    phone.replaceChildren(
      head(fill(words.progress, { done: learned, total: questions.length })),
      element(
        "div",
        { class: "exam__progress", "aria-hidden": "true" },
        ...questions.map((_, place) => element("i", { class: place < learned ? "is-done" : "" })),
      ),
      element(
        "p",
        { class: "exam__sentence" },
        `${before} `,
        element("span", { class: "exam__gap" }, "……"),
        ` ${after}`,
      ),
      ...shuffled.map((option) => button(option, "button", () => answer(option))),
    );
  };
  const draw = (focus: boolean) => {
    const next = queue[0];
    if (next === undefined) finish();
    else ask(next);
    if (focus) phone.querySelector("button")!.focus();
  };
  draw(false);
});
