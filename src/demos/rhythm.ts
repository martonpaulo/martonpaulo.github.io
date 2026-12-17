// The marcação of a maracatu, as Batuque writes it (#124): the sixteen steps of one turn, and which
// sound plays on each, how loud and how high. No DOM, so `node --test` loads this file directly.

export const STEPS = 16;
export const BEATS_PER_MINUTE = 115;
/** Sixteen steps are four beats. */
export const STEPS_PER_BEAT = 4;

export const INSTRUMENTS = ["alfaia", "caixa", "agbe", "agogo"] as const;
export type Instrument = (typeof INSTRUMENTS)[number];
export type Sound = "alfaiaMain" | "alfaiaAnswer" | "caixa" | "agbe" | "agogo";

export interface Hit {
  step: number;
  sound: Sound;
  /** 0 to 1. */
  volume: number;
  /** How fast the sound plays, which sets how high it is. 1 is the sound as recorded. */
  rate: number;
}

const hits = (sound: Sound, volume: number, steps: number[], rate = 1): Hit[] =>
  steps.map((step) => ({ step, sound, volume, rate }));
const everyStep = Array.from({ length: STEPS }, (_, step) => step);
/** The snare plays every step, and the first of each four is the loudest. */
const CAIXA_ACCENTS = [0.5, 0.19, 0.35, 0.25];
/** The higher of the two bells of the agogô. */
const HIGH_BELL = 1.19;

export const PATTERN: Record<Instrument, Hit[]> = {
  alfaia: [...hits("alfaiaMain", 1, [0, 9, 13]), ...hits("alfaiaAnswer", 0.9, [8, 12])],
  caixa: everyStep.flatMap((step) => hits("caixa", CAIXA_ACCENTS[step % STEPS_PER_BEAT]!, [step])),
  agbe: [...hits("agbe", 0.6, [0, 4, 8, 12]), ...hits("agbe", 0.4, [2, 3, 6, 7, 10, 11, 14, 15])],
  agogo: [
    ...hits("agogo", 0.5, [0, 4, 8, 12, 15]),
    ...hits("agogo", 0.42, [2, 6, 9, 11, 14], HIGH_BELL),
  ],
};
