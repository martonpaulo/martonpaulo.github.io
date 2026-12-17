import { mount, part, parts } from "./dom";

mount("windowhop", (root) => {
  const dialog = part<HTMLDialogElement>(root, "switcher");
  const windows = [...dialog.querySelectorAll("a")];
  const list = dialog.querySelector("ul")!;
  const columns = () => getComputedStyle(list).gridTemplateColumns.split(" ").length;

  for (const button of parts(root, "open")) {
    button.addEventListener("click", () => {
      dialog.showModal();
      // Like the app, it opens on the window after the one in use.
      windows[1]!.focus();
    });
  }
  part(root, "close").addEventListener("click", () => dialog.close());
  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) dialog.close();
  });
  dialog.addEventListener("keydown", (event) => {
    const moves: Record<string, number> = {
      ArrowRight: 1,
      ArrowLeft: -1,
      ArrowDown: columns(),
      ArrowUp: -columns(),
    };
    const move = moves[event.key];
    if (!move) return;
    event.preventDefault();
    const from = windows.findIndex((link) => link === document.activeElement);
    windows.at((from + move) % windows.length)!.focus();
  });
});
