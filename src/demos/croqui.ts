import { mount, part } from "./dom";

mount("croqui", (root) => {
  const slider = part<HTMLInputElement>(root, "slider");
  slider.addEventListener("input", () => root.style.setProperty("--at", `${slider.value}%`));
});
