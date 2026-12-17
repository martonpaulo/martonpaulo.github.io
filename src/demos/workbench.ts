import { workbench as words } from "../../db/demos.json";
import { fill } from "../lib/copy";
import { mount, part, parts } from "./dom";
import { advance, finished, laneStatus, RESTART, START, type Run } from "./workbench-run";

/** The time between two steps: long enough to read, short enough to wait for. */
const STEP_MS = 800;

mount("workbench", (root) => {
  let run: Run = START;
  const lanes = parts(root, "lane");
  const panels = ["question", "chosen", "finished"].map((name) => part(root, name));

  const draw = (waiting: boolean) => {
    for (const [index, lane] of lanes.entries()) {
      const { look, now, before } = laneStatus(run, index, waiting);
      const status = part(lane, "now");
      status.className = `terminal__${look}`;
      status.textContent = now;
      part(lane, "before").textContent = before;
    }
  };
  const show = (name: string) => {
    for (const panel of panels) panel.hidden = panel.dataset["part"] !== name;
  };

  for (const answer of parts(root, "answer")) {
    answer.addEventListener("click", () => {
      part(root, "choice").textContent = fill(words.chosen, {
        answer: answer.textContent.trim().toLowerCase(),
      });
      show("chosen");
      draw(false);
      const timer = setInterval(() => {
        run = advance(run);
        draw(false);
        if (!finished(run)) return;
        clearInterval(timer);
        show("finished");
      }, STEP_MS);
    });
  }
  part(root, "again").addEventListener("click", () => {
    run = RESTART;
    draw(true);
    show("question");
    parts(root, "answer")[0]!.focus();
  });
});
