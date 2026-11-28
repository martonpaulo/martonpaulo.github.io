// How the page checks (scripts/layout-check.mjs, scripts/state-check.mjs,
// scripts/engines-check.mjs) end on what they found.

/** Writes each distinct failure on its own line to stderr and exits 1; returns when there is none. */
export function exitOnFailures(failures) {
  if (failures.length === 0) return;
  process.stderr.write(`${[...new Set(failures)].join("\n")}\n`);
  process.exit(1);
}
