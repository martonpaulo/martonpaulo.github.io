// The weekly count of the site's numbers (#126), apart from its script so a test runs it with steps
// that touch nothing: scripts/figures-refresh.mjs gives the real ones.

/** The files scripts/metrics.mjs writes: they are restored when a count is not published. */
export const COUNTED = ["db/projects.json", "db/figures.json", "src/assets/organizations"];
/** The two files whose numbers decide if a count is published. */
export const COMPARED = COUNTED.filter((path) => path.endsWith(".json"));
export const SUBJECT = "chore: count the public figures again";

/** A copy of a recorded value without its `at`: the day of a count is no number. */
export function withoutDays(value) {
  if (Array.isArray(value)) return value.map(withoutDays);
  if (value === null || typeof value !== "object") return value;
  return Object.fromEntries(
    Object.entries(value)
      .filter(([key]) => key !== "at")
      .map(([key, inner]) => [key, withoutDays(inner)]),
  );
}

/** True when a number, a list or a name differs between two recorded files, their days left out. */
export const numbersChanged = (before, after) =>
  JSON.stringify(withoutDays(JSON.parse(before))) !==
  JSON.stringify(withoutDays(JSON.parse(after)));

/**
 * One pass: count, keep the count only when a number changed and `pnpm validate` passes, then
 * publish it. Any other end restores the counted files, so a failed count changes nothing.
 * `steps` gives `ready()` (empty, or why the checkout cannot be counted), `committed(path)` and
 * `current(path)` (the text in HEAD and on disk), `restore()`, `say(line)`, `warn(line)`, and
 * `count()`, `format()`, `validate()`, `commit()` and `push()`, each an exit status. Resolves to
 * the exit status of the pass: 0 counted (published or not), 1 failed.
 */
export async function refresh(steps) {
  const why = await steps.ready();
  if (why) return failed(steps, `the checkout cannot be counted: ${why}`, false);
  const before = await Promise.all(COMPARED.map((path) => steps.committed(path)));
  if ((await steps.count()) !== 0) return failed(steps, "the count stopped");
  if ((await steps.format()) !== 0)
    return failed(steps, "the counted files could not be formatted");
  const after = await Promise.all(COMPARED.map((path) => steps.current(path)));
  if (!before.some((text, index) => numbersChanged(text, after[index]))) {
    await steps.restore();
    steps.say("no number changed; nothing was published");
    return 0;
  }
  if ((await steps.validate()) !== 0) return failed(steps, "pnpm validate failed");
  if ((await steps.commit()) !== 0) return failed(steps, "the new numbers could not be committed");
  // The commit stays: it is the count, and the next pass refuses until it is pushed by hand.
  if ((await steps.push()) !== 0) return failed(steps, "the commit was not pushed", false);
  steps.say("the new numbers were published");
  return 0;
}

async function failed(steps, what, restore = true) {
  if (restore) await steps.restore();
  steps.warn(`${what}; ${restore ? "the counted files were restored" : "nothing was restored"}`);
  return 1;
}
