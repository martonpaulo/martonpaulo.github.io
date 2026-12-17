// The run the terminal shows (#124): how far each lane is, and the words for it. The page is built
// with the same function the script uses, so the first screen needs no script to be right.
import { workbench as words } from "../../db/demos.json";

/** How far each of the four lanes is: 0 plans, 1 implements, 2 tests, 3 reviews, 4 is on main. */
export type Run = readonly number[];

/** The visitor arrives in the middle of a run. */
export const START: Run = [1, 2, 1, 4];
/** A second run starts earlier, so it is worth watching. */
export const RESTART: Run = [0, 1, 1, 0];
/** The lane whose agent asks a question, by position. */
const ASKING_LANE = 2;
export const LANDED = words.steps.length;

export interface LaneStatus {
  look: "asking" | "landed" | "working";
  now: string;
  /** What the lane finished before, when there is something. */
  before: string;
}

export function laneStatus(run: Run, lane: number, waiting: boolean): LaneStatus {
  const step = run[lane]!;
  if (waiting && lane === ASKING_LANE)
    return { look: "asking", now: `● ${words.asking}`, before: "" };
  if (step >= LANDED) return { look: "landed", now: `✓ ${words.landed}`, before: "" };
  const done = words.done[step - 1];
  return { look: "working", now: `● ${words.steps[step]}`, before: done ? `✓ ${done}` : "" };
}

/** The run after one step: the lane that is most behind moves. */
export function advance(run: Run): Run {
  const behind = run.indexOf(Math.min(...run));
  return run.map((step, lane) => (lane === behind ? step + 1 : step));
}

export const finished = (run: Run) => run.every((step) => step >= LANDED);
