import { panoram as words } from "../../db/demos.json";
import { choose, mount, part, parts, prefersCalm } from "./dom";

const MOVE_MS = 480;
const MOVE_EASE = "cubic-bezier(0.2, 0.8, 0.2, 1)";

mount("panoram", (root) => {
  const views = parts(root, "view");
  const apps = parts(root, "app");
  const order = (message: HTMLElement) => Number(message.dataset["order"]);
  const messages = parts(root, "message").sort((a, b) => order(a) - order(b));

  const place = (together: boolean) => {
    for (const message of messages) {
      const list = together
        ? part(root, "one-list")
        : part(apps[words.messages[order(message)]!.app]!, "app-list");
      list.append(message);
    }
    for (const app of apps) app.hidden = together;
    part(root, "one").hidden = !together;
    part(root, "inboxes").classList.toggle("is-one", together);
  };
  const show = (view: number) => {
    const before = messages.map((message) => message.getBoundingClientRect());
    place(view === 1);
    part(root, "says").textContent = words.says[view]!;
    if (prefersCalm()) return;
    // Each message travels from where it was to where it is now, so the visitor can follow it.
    for (const [index, message] of messages.entries()) {
      const [from, to] = [before[index]!, message.getBoundingClientRect()];
      const start = `translate(${from.left - to.left}px, ${from.top - to.top}px)`;
      message.animate([{ transform: start }, { transform: "none" }], {
        duration: MOVE_MS,
        easing: MOVE_EASE,
      });
    }
  };

  for (const [index, button] of views.entries()) {
    button.addEventListener("click", () => {
      choose(views, button);
      show(index);
    });
  }
});
