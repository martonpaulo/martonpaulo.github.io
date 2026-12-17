// What every small version shares (#124): finding its own elements, drawing new ones, and knowing
// whether the visitor asked for less motion. No library; each version is one file on its own page.

type Attributes = Record<string, string | number | boolean>;

/** Starts a small version in every element that asks for it: `data-demo="<name>"`. */
export function mount(name: string, start: (root: HTMLElement) => void): void {
  for (const root of document.querySelectorAll<HTMLElement>(`[data-demo="${name}"]`)) start(root);
}

/** The one element of a version marked `data-part="<name>"`. */
export function part<T extends Element = HTMLElement>(root: ParentNode, name: string): T {
  const found = root.querySelector<T>(`[data-part="${name}"]`);
  if (!found) throw new Error(`a small version has no part ${name}`);
  return found;
}

/** Every element of a version marked `data-part="<name>"`. */
export function parts<T extends Element = HTMLElement>(root: ParentNode, name: string): T[] {
  return [...root.querySelectorAll<T>(`[data-part="${name}"]`)];
}

/** A new element with its attributes and children. An attribute set to false is left out. */
export function element<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  attributes: Attributes = {},
  ...children: (Node | string)[]
): HTMLElementTagNameMap[K] {
  const made = document.createElement(tag);
  for (const [name, value] of Object.entries(attributes)) {
    if (value !== false) made.setAttribute(name, value === true ? "" : String(value));
  }
  made.append(...children);
  return made;
}

/** Marks the chosen button of a group, and only that one. */
export function choose(buttons: readonly Element[], chosen: Element): void {
  for (const button of buttons) button.setAttribute("aria-pressed", String(button === chosen));
}

/** Whether the visitor asked their system for less motion. */
export const prefersCalm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

/** A canvas drawn in CSS pixels, sharp at the screen's own density. Returns its new size. */
export function fitCanvas(canvas: HTMLCanvasElement, context: CanvasRenderingContext2D) {
  const density = devicePixelRatio || 1;
  const [width, height] = [canvas.clientWidth, canvas.clientHeight];
  canvas.width = width * density;
  canvas.height = height * density;
  context.setTransform(density, 0, 0, density, 0, 0);
  return { width, height };
}

/** The 2D context of a canvas, which every browser the site supports has. */
export function contextOf(canvas: HTMLCanvasElement): CanvasRenderingContext2D {
  const context = canvas.getContext("2d");
  if (!context) throw new Error("this browser has no 2D canvas");
  return context;
}

/** Where the pointer is, in the CSS pixels of an element. */
export function pointIn(target: Element, event: MouseEvent): [number, number] {
  const box = target.getBoundingClientRect();
  return [event.clientX - box.left, event.clientY - box.top];
}
