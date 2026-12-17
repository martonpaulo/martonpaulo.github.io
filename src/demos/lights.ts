import { lights as words } from "../../db/demos.json";
import { fill } from "../lib/copy";
import { contextOf, fitCanvas, mount, part, pointIn, prefersCalm } from "./dom";

const COUNT = 40;
/** The five hues of Lights: amber, green, cyan, blue and rose. */
const HUES = [42, 168, 205, 285, 340];
const SPEED = 0.0011;
const SMALLEST = 2.2;
const SIZE_RANGE = 3.4;
/** A light glows this many times wider than it is, and wider still while it speaks. */
const GLOW = 5;
const CHOSEN_GLOW = 9;
/** The edges of the field, as a part of its size, where a light turns back. */
const EDGE = 0.03;
/** How near two lights are joined: a tenth of the field, and never less than this many pixels. */
const REACH = 0.1;
const MIN_REACH = 70;
const LINE_OPACITY = 0.5;
const LINE_COLOR = (opacity: number) => `rgb(200 220 255 / ${opacity})`;
const NIGHT = "#05080d";
/** The glow of a hue: nearly white at the center, full color a fifth of the way, then nothing. */
const GLOW_STOPS: readonly [at: number, color: (hue: number) => string][] = [
  [0, (hue) => `hsl(${hue} 95% 88%)`],
  [0.2, (hue) => `hsl(${hue} 90% 70% / 0.85)`],
  [1, (hue) => `hsl(${hue} 90% 60% / 0)`],
];
/** Random numbers go from 0 to 1, so this is the middle: no direction, or half of the lights. */
const MIDDLE = 0.5;
/** From this many neighbors a light is in a crowd. */
const CROWD = 4;
/** The button visits the lights in steps of this size, so two visits in a row are never neighbors. */
const VISIT_STEP = 7;

interface Light {
  x: number;
  y: number;
  dx: number;
  dy: number;
  size: number;
  hue: number;
  /** A calm light likes the quiet; the others like company. */
  calm: boolean;
}

const makeLight = (): Light => ({
  x: Math.random(),
  y: Math.random(),
  dx: (Math.random() - MIDDLE) * SPEED,
  dy: (Math.random() - MIDDLE) * SPEED,
  size: SMALLEST + Math.random() * SIZE_RANGE,
  hue: HUES[Math.floor(Math.random() * HUES.length)]!,
  calm: Math.random() > MIDDLE,
});

mount("lights", (root) => {
  const canvas = part<HTMLCanvasElement>(root, "sky");
  const context = contextOf(canvas);
  const lights = Array.from({ length: COUNT }, makeLight);
  let { width, height } = fitCanvas(canvas, context);
  let chosen: Light | undefined;
  let visits = 0;

  const distance = (a: Light, b: Light) => Math.hypot((a.x - b.x) * width, (a.y - b.y) * height);
  const reach = () => Math.max(MIN_REACH, width * REACH);

  const move = (light: Light) => {
    light.x += light.dx;
    light.y += light.dy;
    if (light.x < EDGE || light.x > 1 - EDGE) light.dx *= -1;
    if (light.y < EDGE || light.y > 1 - EDGE) light.dy *= -1;
  };
  const join = (a: Light, b: Light) => {
    const closeness = 1 - distance(a, b) / reach();
    if (closeness <= 0) return;
    context.strokeStyle = LINE_COLOR(LINE_OPACITY * closeness);
    context.beginPath();
    context.moveTo(a.x * width, a.y * height);
    context.lineTo(b.x * width, b.y * height);
    context.stroke();
  };
  const shine = (light: Light) => {
    const [x, y] = [light.x * width, light.y * height];
    const radius = light.size * (light === chosen ? CHOSEN_GLOW : GLOW);
    const glow = context.createRadialGradient(x, y, 0, x, y, radius);
    for (const [at, color] of GLOW_STOPS) glow.addColorStop(at, color(light.hue));
    context.fillStyle = glow;
    context.beginPath();
    context.arc(x, y, radius, 0, 2 * Math.PI);
    context.fill();
  };
  const draw = () => {
    if (canvas.clientWidth !== width) ({ width, height } = fitCanvas(canvas, context));
    context.fillStyle = NIGHT;
    context.fillRect(0, 0, width, height);
    for (const [index, light] of lights.entries()) {
      for (const other of lights.slice(index + 1)) join(light, other);
    }
    for (const light of lights) shine(light);
  };

  const say = (light: Light): string => {
    const count = lights.filter((other) => other !== light && distance(light, other) < reach());
    if (count.length === 0) return light.calm ? words.aloneCalm : words.alone;
    if (count.length === 1) return words.one;
    const crowd = light.calm ? words.manyCalm : words.many;
    return fill(count.length < CROWD ? words.few : crowd, { count: count.length });
  };
  const listen = (light: Light) => {
    chosen = light;
    part(root, "voice").textContent = say(light);
    draw();
  };

  canvas.addEventListener("click", (event) => {
    const [x, y] = pointIn(canvas, event);
    const away = (light: Light) => Math.hypot(light.x * width - x, light.y * height - y);
    listen(lights.reduce((nearest, light) => (away(light) < away(nearest) ? light : nearest)));
  });
  part(root, "listen").addEventListener("click", () => {
    listen(lights[(visits++ * VISIT_STEP) % COUNT]!);
  });

  // The field moves only while it is on the screen, and never for a visitor who asked for less motion.
  let visible = false;
  let running = false;
  const run = () => {
    running = visible && !prefersCalm();
    draw();
    if (!running) return;
    for (const light of lights) move(light);
    requestAnimationFrame(run);
  };
  new IntersectionObserver(([entry]) => {
    visible = entry!.isIntersecting;
    if (visible && !running) run();
  }).observe(canvas);
  new ResizeObserver(draw).observe(canvas);
});
