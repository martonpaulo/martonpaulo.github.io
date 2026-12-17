import { trickleTabs as words } from "../../db/demos.json";
import { mount, part, parts, prefersCalm } from "./dom";

/** Trickle Tabs keeps this many pages loaded; the one used longest ago goes to sleep. */
const AWAKE = 8;
/** The time between two pages that load by themselves. */
const LOAD_MS = 110;

mount("trickle-tabs", (root) => {
  const all = parts(root, "all-tab");
  const used = parts(root, "used-tab");
  let awake = [0];
  let timer: ReturnType<typeof setInterval> | undefined;

  const mark = (tab: Element, loaded: boolean) => {
    tab.classList.toggle("is-loaded", loaded);
    part(tab, "state").textContent = loaded ? words.loaded : words.waiting;
  };
  const drawAll = (loaded: number) => {
    for (const [index, tab] of all.entries()) mark(tab, index < loaded);
    part(root, "all-count").textContent = String(loaded);
  };
  const drawUsed = () => {
    for (const [index, tab] of used.entries()) mark(tab, awake.includes(index));
    part(root, "used-count").textContent = String(awake.length);
    part(root, "used-words").textContent =
      awake.length === 1 ? words.pageLoaded : words.pagesLoaded;
  };

  for (const [index, tab] of used.entries()) {
    tab.addEventListener("click", () => {
      awake = [...awake.filter((other) => other !== index), index].slice(-AWAKE);
      drawUsed();
    });
  }
  part(root, "open").addEventListener("click", () => {
    clearInterval(timer);
    awake = [0];
    drawUsed();
    if (prefersCalm()) return drawAll(all.length);
    let loaded = 0;
    drawAll(loaded);
    timer = setInterval(() => {
      drawAll(++loaded);
      if (loaded === all.length) clearInterval(timer);
    }, LOAD_MS);
  });
});
