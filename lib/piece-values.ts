/**
 * Values the interactive project pieces need in the browser. Kept apart from
 * lib/project-page.ts, which reads every project's words, so a piece's code
 * doesn't carry the whole site's content with it.
 */

/** The world model's piece moves through frames 0 to this many steps ahead. */
export const WORLD_MODEL_STEPS = 10;

export type StepWords = { startingFrame: string; stepAhead: string; stepsAhead: string };

/** The slider's label: "Starting frame", "1 step ahead", "6 steps ahead". */
export function stepLabel(k: number, words: StepWords): string {
  if (k <= 0) return words.startingFrame;
  return `${k} ${k === 1 ? words.stepAhead : words.stepsAhead}`;
}

/** Grokking's addition table (design/SPEC.md): 48 × 16, wrapping at 5 to 31, opening at 13. */
export const MOD_GRID = { columns: 48, rows: 16, min: 5, max: 31, start: 13 } as const;
