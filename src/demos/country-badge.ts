import { countryBadge as words } from "../../db/demos.json";
import { fill } from "../lib/copy";
import flags from "./assets/flags.json";
import { drawBadge } from "./badge";
import { choose, element, mount, part, parts } from "./dom";

/** The file's address is released once the browser has surely started to save it. */
const RELEASE_MS = 1_000;

mount("country-badge", (root) => {
  const buttons = parts(root, "flag");
  let country = flags[0]!;
  let background = country.backgrounds[0]!;

  // The flags are drawings of this site, written by this project, never a visitor's text.
  const badge = () =>
    drawBadge(country.flag, background, fill(words.badge, { country: country.name }));
  const drawBadgeHere = () => (part(root, "badge").innerHTML = badge());

  const pick = (index: number) => {
    country = flags[index]!;
    background = country.backgrounds[0]!;
    const choices = country.backgrounds.map((color, number) => {
      const choice = element("button", {
        type: "button",
        class: "badge-maker__background",
        "aria-label": fill(words.backgroundOption, { number: number + 1 }),
        "aria-pressed": `${color === background}`,
      });
      choice.style.setProperty("--paint", color);
      choice.addEventListener("click", () => {
        background = color;
        choose(choices, choice);
        drawBadgeHere();
      });
      return choice;
    });
    part(root, "backgrounds").replaceChildren(...choices);
    drawBadgeHere();
  };

  for (const [index, button] of buttons.entries()) {
    button.addEventListener("click", () => {
      choose(buttons, button);
      pick(index);
    });
  }
  part(root, "download").addEventListener("click", () => {
    const address = URL.createObjectURL(new Blob([badge()], { type: "image/svg+xml" }));
    const name = `${country.name.toLowerCase().replaceAll(" ", "-")}-badge.svg`;
    element("a", { href: address, download: name }).click();
    setTimeout(() => URL.revokeObjectURL(address), RELEASE_MS);
  });
  pick(0);
});
