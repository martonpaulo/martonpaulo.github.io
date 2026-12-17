// Smart Pen's reading of a stroke (#124): a circle, a triangle, a rectangle, or writing, which stays
// as it was drawn. No DOM, so `node --test` loads this file directly.

export type Point = [x: number, y: number];
export type Shape = "circle" | "triangle" | "rectangle";
export interface CleanShape {
  shape: Shape;
  points: Point[];
}

/** A smaller stroke is a letter or a dot. */
const MIN_SIZE = 40;
/** The two ends of a shape meet, or nearly: their distance, as a part of its size. */
const OPEN_ENDS = 0.28;
/** How far from an ellipse the points may be, on average, as a part of its radius. */
const ROUGHNESS = 0.09;
/** An ellipse whose sides differ by less than this is a circle. */
const NEARLY_ROUND = 0.2;
/** A bend smaller than this, as a part of the shape's size, is the hand shaking, not a corner. */
const CORNER = 0.09;
const CIRCLE_POINTS = 72;
const TRIANGLE_CORNERS = 3;
const RECTANGLE_CORNERS = 4;

const distance = (a: Point, b: Point) => Math.hypot(a[0] - b[0], a[1] - b[1]);

/** How far a point is from the line through two others. */
function fromLine(point: Point, from: Point, to: Point): number {
  const length = distance(from, to);
  if (length < 1) return distance(point, from);
  const area = (to[0] - from[0]) * (from[1] - point[1]) - (from[0] - point[0]) * (to[1] - from[1]);
  return Math.abs(area) / length;
}

/** The stroke without the points that a straight line already says (Ramer, Douglas and Peucker). */
function simplify(points: Point[], tolerance: number): Point[] {
  const [first, last] = [points[0]!, points.at(-1)!];
  let farthest = 0;
  let split = 0;
  for (const [index, point] of points.entries()) {
    const away = fromLine(point, first, last);
    if (away > farthest) [farthest, split] = [away, index];
  }
  if (farthest <= tolerance) return [first, last];
  return [
    ...simplify(points.slice(0, split + 1), tolerance).slice(0, -1),
    ...simplify(points.slice(split), tolerance),
  ];
}

export function circleAt(center: Point, width: number, height = width, count = CIRCLE_POINTS) {
  return Array.from({ length: count + 1 }, (_, index): Point => {
    const angle = (index / count) * 2 * Math.PI;
    return [center[0] + (width / 2) * Math.cos(angle), center[1] + (height / 2) * Math.sin(angle)];
  });
}

/** The clean shape a stroke was meant to be, or null when it is writing. */
export function cleanShape(stroke: Point[]): CleanShape | null {
  const xs = stroke.map(([x]) => x);
  const ys = stroke.map(([, y]) => y);
  const [left, right] = [Math.min(...xs), Math.max(...xs)];
  const [top, bottom] = [Math.min(...ys), Math.max(...ys)];
  const [width, height] = [right - left, bottom - top];
  const size = Math.hypot(width, height);
  if (size < MIN_SIZE || distance(stroke[0]!, stroke.at(-1)!) > size * OPEN_ENDS) return null;

  const center: Point = [(left + right) / 2, (top + bottom) / 2];
  const offEllipse = stroke.map(([x, y]) =>
    Math.abs(
      Math.hypot((x - center[0]) / (width / 2 || 1), (y - center[1]) / (height / 2 || 1)) - 1,
    ),
  );
  if (offEllipse.reduce((sum, off) => sum + off, 0) / stroke.length < ROUGHNESS) {
    const round = Math.abs(width - height) < NEARLY_ROUND * Math.max(width, height);
    const average = (width + height) / 2;
    const points = round ? circleAt(center, average) : circleAt(center, width, height);
    return { shape: "circle", points };
  }

  // The point farthest from the center is a corner, so the count of corners starts there.
  const farthest = stroke.reduce(
    (best, point, index) =>
      distance(point, center) > distance(stroke[best]!, center) ? index : best,
    0,
  );
  const fromCorner = [...stroke.slice(farthest), ...stroke.slice(0, farthest + 1)];
  const corners = simplify(fromCorner, size * CORNER).slice(0, -1);
  if (corners.length === TRIANGLE_CORNERS) {
    return { shape: "triangle", points: [...corners, corners[0]!] };
  }
  if (corners.length === RECTANGLE_CORNERS) {
    const points: Point[] = [
      [left, top],
      [right, top],
      [right, bottom],
      [left, bottom],
      [left, top],
    ];
    return { shape: "rectangle", points };
  }
  return null;
}
