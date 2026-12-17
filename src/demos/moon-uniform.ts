import { mount, part } from "./dom";

mount("moon-uniform", (root) => {
  const field = part<HTMLInputElement>(root, "field");
  const words = part(root, "words");
  const draw = () => {
    words.textContent = field.value;
    words.style.setProperty("--letters", String(field.value.length));
  };
  field.addEventListener("input", draw);
  draw();
});
