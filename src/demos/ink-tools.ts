import { inkTools as words } from "../../db/demos.json";
import { fill } from "../lib/copy";
import { contextOf, fitCanvas, mount, part, parts, pointIn, prefersCalm } from "./dom";
import { circleAt, cleanShape, type Point, type Shape } from "./shapes";

const PAPER = "#f4f1ea";
const DOTS = "#c9c4b8";
const INK = "#22201c";
const DOT_GAP = 24;
const DOT_SIZE = 1.5;
const PEN_WIDTH = 3.2;
/** A stroke with fewer points is a touch by mistake. */
const MIN_POINTS = 6;

/** The shape a button draws: its size as a part of the page, and where the next one goes. */
const SIZE = 0.19;
const FIRST_X = 0.2;
const NEXT_X = 0.3;
const PLACES = 3;
/** How much the hand shakes, as a part of the shape's size. */
const SHAKE = 0.05;
/** The base of the triangle under its center, and half the rectangle's height, as parts of the size. */
const TRIANGLE_BASE = 0.8;
const RECTANGLE_HALF = 0.7;
/** Random numbers go from 0 to 1, so a shake goes to both sides of this. */
const MIDDLE = 0.5;
const POINTS_PER_SIDE = 12;
const CIRCLE_POINTS = 36;
/** The pen waits before it cleans the shape, so the visitor sees both. */
const WAIT_MS = 350;

/** The corners of a shape around a point, and back to the first one. */
function outline(shape: Shape, [x, y]: Point, size: number): Point[] {
  if (shape === "circle") return circleAt([x, y], 2 * size, 2 * size, CIRCLE_POINTS);
  if (shape === "triangle") {
    const base = y + size * TRIANGLE_BASE;
    return [
      [x, y - size],
      [x + size, base],
      [x - size, base],
      [x, y - size],
    ];
  }
  const half = size * RECTANGLE_HALF;
  return [
    [x - size, y - half],
    [x + size, y - half],
    [x + size, y + half],
    [x - size, y + half],
    [x - size, y - half],
  ];
}

/** The outline as a hand draws it: many points, none of them exactly in place. */
function byHand(corners: Point[], size: number): Point[] {
  const steps = corners.length > CIRCLE_POINTS ? 1 : POINTS_PER_SIDE;
  const shake = () => (Math.random() - MIDDLE) * size * SHAKE;
  return corners.slice(1).flatMap((to, index) => {
    const from = corners[index]!;
    return Array.from({ length: steps }, (_, step): Point => {
      const part = (step + 1) / steps;
      return [
        from[0] + (to[0] - from[0]) * part + shake(),
        from[1] + (to[1] - from[1]) * part + shake(),
      ];
    });
  });
}

mount("ink-tools", (root) => {
  const page = part<HTMLCanvasElement>(root, "page");
  const context = contextOf(page);
  let { width, height } = fitCanvas(page, context);
  let strokes: Point[][] = [];
  let current: Point[] = [];
  let drawing = false;
  /** A button's shape is on its way, so the pen and the other buttons wait. */
  let busy = false;

  const draw = () => {
    if (page.clientWidth !== width) ({ width, height } = fitCanvas(page, context));
    context.fillStyle = PAPER;
    context.fillRect(0, 0, width, height);
    context.fillStyle = DOTS;
    for (let y = DOT_GAP; y < height; y += DOT_GAP) {
      for (let x = DOT_GAP; x < width; x += DOT_GAP) context.fillRect(x, y, DOT_SIZE, DOT_SIZE);
    }
    context.strokeStyle = INK;
    context.lineWidth = PEN_WIDTH;
    context.lineJoin = context.lineCap = "round";
    for (const [first, ...rest] of [...strokes, current]) {
      if (!first) continue;
      context.beginPath();
      context.moveTo(...first);
      for (const point of rest) context.lineTo(...point);
      context.stroke();
    }
  };
  const say = (text: string) => (part(root, "says").textContent = text);

  const finish = (stroke: Point[]) => {
    const clean = cleanShape(stroke);
    strokes.push(clean?.points ?? stroke);
    current = [];
    draw();
    say(
      clean ? fill(words.clean, { shape: words.shapes[clean.shape].toLowerCase() }) : words.writing,
    );
  };
  const lift = () => {
    if (!drawing) return;
    drawing = false;
    if (current.length > MIN_POINTS) return finish(current);
    current = [];
    draw();
  };

  page.addEventListener("pointerdown", (event) => {
    if (busy) return;
    page.setPointerCapture(event.pointerId);
    drawing = true;
    current = [pointIn(page, event)];
  });
  page.addEventListener("pointermove", (event) => {
    if (!drawing) return;
    current.push(pointIn(page, event));
    draw();
  });
  page.addEventListener("pointerup", lift);
  page.addEventListener("pointercancel", lift);

  const drawShape = (shape: Shape) => {
    const size = Math.min(width, height) * SIZE;
    const place = FIRST_X + NEXT_X * (strokes.length % PLACES);
    const stroke = byHand(outline(shape, [width * place, height / 2], size), size);
    if (prefersCalm()) return finish(stroke);
    busy = true;
    const next = () => {
      current = stroke.slice(0, current.length + 1);
      draw();
      if (current.length < stroke.length) return requestAnimationFrame(next);
      return setTimeout(() => {
        busy = false;
        finish(stroke);
      }, WAIT_MS);
    };
    next();
  };
  for (const button of parts(root, "shape")) {
    button.addEventListener("click", () => {
      if (!busy) drawShape(button.dataset["shape"] as Shape);
    });
  }
  part(root, "clear").addEventListener("click", () => {
    if (busy) return;
    strokes = [];
    draw();
    say(words.cleared);
  });
  new ResizeObserver(draw).observe(page);
});
