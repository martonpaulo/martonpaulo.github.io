import { batuque as words } from "../../db/demos.json";
import { mount, part, parts, prefersCalm } from "./dom";
import {
  BEATS_PER_MINUTE,
  INSTRUMENTS,
  type Instrument,
  PATTERN,
  type Sound,
  STEPS,
  STEPS_PER_BEAT,
} from "./rhythm";

const STEP_S = 60 / BEATS_PER_MINUTE / STEPS_PER_BEAT;
const DEGREES_PER_STEP = 360 / STEPS;
/** The sounds are given to the browser a little before their time, so a busy page never breaks the rhythm. */
const AHEAD_S = 0.15;
const FEED_MS = 40;
/** The first step waits this long, so the first sound is never cut. */
const FIRST_STEP_S = 0.1;
/** Four instruments together stay under the loudest a speaker takes. */
const MIX = 0.8;

mount("batuque", (root) => {
  const play = part(root, "play");
  const hand = part<SVGLineElement>(root, "hand");
  const dots = parts<SVGCircleElement>(root, "dot");
  const addresses = JSON.parse(root.dataset["sounds"]!) as Record<Sound, string>;
  const playing = new Set<Instrument>(INSTRUMENTS);
  let stop: (() => void) | undefined;

  const instrumentOf = (target: Element) =>
    target.closest<HTMLElement | SVGElement>("[data-instrument]")!.dataset[
      "instrument"
    ] as Instrument;

  const start = async () => {
    const context = new AudioContext();
    let stopped = false;
    let feeding: ReturnType<typeof setInterval> | undefined = undefined;
    stop = () => {
      stopped = true;
      stop = undefined;
      clearInterval(feeding);
      void context.close();
      play.textContent = words.play;
      for (const dot of dots) dot.classList.remove("is-hit");
    };
    play.textContent = words.stop;

    const sounds = new Map<Sound, AudioBuffer>();
    await Promise.all(
      Object.entries(addresses).map(async ([name, address]) => {
        const file = await (await fetch(address)).arrayBuffer();
        sounds.set(name as Sound, await context.decodeAudioData(file));
      }),
    );
    if (stopped) return;

    const startTime = context.currentTime + FIRST_STEP_S;
    let next = 0;
    const feed = () => {
      for (; startTime + next * STEP_S < context.currentTime + AHEAD_S; next++) {
        for (const instrument of playing) {
          for (const hit of PATTERN[instrument]) {
            if (hit.step !== next % STEPS) continue;
            const source = context.createBufferSource();
            const gain = context.createGain();
            source.buffer = sounds.get(hit.sound)!;
            source.playbackRate.value = hit.rate;
            gain.gain.value = hit.volume * MIX;
            source.connect(gain).connect(context.destination);
            source.start(Math.max(context.currentTime, startTime + next * STEP_S));
          }
        }
      }
    };
    const draw = () => {
      if (stopped) return;
      const position = Math.max(0, (context.currentTime - startTime) / STEP_S) % STEPS;
      const step = Math.floor(position);
      const angle = (prefersCalm() ? step : position) * DEGREES_PER_STEP;
      hand.setAttribute("transform", `rotate(${angle})`);
      for (const dot of dots) {
        const hit = Number(dot.dataset["step"]) === step && playing.has(instrumentOf(dot));
        dot.classList.toggle("is-hit", hit);
      }
      requestAnimationFrame(draw);
    };
    feeding = setInterval(feed, FEED_MS);
    feed();
    draw();
  };

  play.addEventListener("click", () => {
    if (stop) return stop();
    part(root, "problem").textContent = "";
    start().catch(() => {
      stop?.();
      part(root, "problem").textContent = words.failed;
    });
  });
  for (const button of parts(root, "instrument")) {
    button.addEventListener("click", () => {
      const instrument = instrumentOf(button);
      const on = !playing.has(instrument);
      if (on) playing.add(instrument);
      else playing.delete(instrument);
      button.setAttribute("aria-pressed", String(on));
      root.querySelector(`g[data-instrument="${instrument}"]`)!.classList.toggle("is-out", !on);
    });
  }
  // A page the visitor leaves makes no sound.
  addEventListener("pagehide", () => stop?.());
});
