import { projects, type Fact, type Project, type Result } from "@/content/projects";
import { demoWord, demoWords, projectsWithPages } from "./content";
import { PACKET, QUORUM_STEPS } from "./quorum-packet";

/**
 * Step blocks run light to dark (design/SPEC.md): 3 steps step-1, slate, ink;
 * 4 steps add step-4-2; 5 steps add step-5-2 and step-5-3. White text only on ink.
 */
const STEPS: Readonly<Record<number, readonly string[]>> = {
  3: ["bg-step-1", "bg-slate", "bg-ink"],
  4: ["bg-step-1", "bg-step-4-2", "bg-slate", "bg-ink"],
  5: ["bg-step-1", "bg-step-5-2", "bg-step-5-3", "bg-slate", "bg-ink"],
};

export type StepColour = { background: string; text: string; dark: boolean };

/** The colour of each of n step blocks, in order. Fewer than 3 take the dark end; more than 5 start lighter. */
export function stepColours(n: number): StepColour[] {
  if (n <= 0) return [];
  const list = STEPS[n] ?? (n < 3 ? STEPS[3].slice(3 - n) : [...Array(n - 5).fill("bg-step-1"), ...STEPS[5]]);
  return list.map((background) => {
    const dark = background === "bg-ink";
    return { background, text: dark ? "text-paper" : "text-ink", dark };
  });
}

/** The project in the "Next project" band, or nothing if it has no published page. */
export function nextProject(p: Project, all: readonly Project[] = projects): Project | undefined {
  const next = p.page?.next;
  return next ? projectsWithPages(all).find((x) => x.slug === next) : undefined;
}

/** Facts with something to say. A fact whose link is missing is hidden rather than shown unlinked. */
export function visibleFacts(p: Project): Fact[] {
  return p.facts.filter(
    (f) => f.label.trim() !== "" && f.value.trim() !== "" && (f.href === undefined || !["", "#"].includes(f.href.trim())),
  );
}

/** The result groups that belong in the section with this heading. Empty groups are left out. */
export function resultsFor(p: Project, heading: string): Result[] {
  return p.results.filter((r) => r.section === heading && r.items.length > 0);
}

export type TallyLayout = { width: number; height: number; squares: { x: number; y: number }[] };

/** Where each square of a tally goes: `perRow` to a row, each `size` wide, every `step` along. */
export function tallyLayout(total: number, perRow: number, size: number, step: number): TallyLayout {
  if (total <= 0) return { width: 0, height: 0, squares: [] };
  const rows = Math.ceil(total / perRow);
  return {
    width: (Math.min(total, perRow) - 1) * step + size,
    height: (rows - 1) * step + size,
    squares: Array.from({ length: total }, (_, i) => ({ x: (i % perRow) * step, y: Math.floor(i / perRow) * step })),
  };
}

/** The words Quorum's piece needs. It's hidden unless every one is there. */
export function quorumStepsReady(p: Project): boolean {
  const filled = (xs: readonly string[], n?: number) =>
    (n === undefined ? xs.length > 0 : xs.length === n) && xs.every((x) => x.trim() !== "");
  return (
    demoWord(p, "label").trim() !== "" &&
    demoWord(p, "packetAlt").trim() !== "" &&
    filled(demoWords(p, "steps"), QUORUM_STEPS) &&
    filled(demoWords(p, "captions"), QUORUM_STEPS) &&
    filled(demoWords(p, "documents"), PACKET.pages.length) &&
    filled(demoWords(p, "figures"))
  );
}

/** How full a result bar is, from a value such as "67.5%". Nothing when the value isn't a percentage. */
export function barWidth(value: string): number | undefined {
  const m = /^(\d+(?:\.\d+)?)\s*%$/.exec(value.trim());
  return m ? Math.min(100, Number(m[1])) : undefined;
}

/** The world model's piece moves through frames 0 to this many steps ahead. */
export const WORLD_MODEL_STEPS = 10;

/** The demo words the world model's piece reads. */
const WORLD_MODEL_WORDS = [
  "label",
  "real",
  "imagined",
  "realAlt",
  "imaginedAlt",
  "play",
  "pause",
  "startingFrame",
  "stepAhead",
  "stepsAhead",
  "sliderLabel",
  "realStrip",
  "imaginedStrip",
] as const;

/** The words the world model's piece needs. It's hidden unless every one is there. */
export function worldModelFramesReady(p: Project): boolean {
  return WORLD_MODEL_WORDS.every((k) => demoWord(p, k).trim() !== "");
}

export type StepWords = { startingFrame: string; stepAhead: string; stepsAhead: string };

/** The slider's label: "Starting frame", "1 step ahead", "6 steps ahead". */
export function stepLabel(k: number, words: StepWords): string {
  if (k <= 0) return words.startingFrame;
  return `${k} ${k === 1 ? words.stepAhead : words.stepsAhead}`;
}

/** The angle in a value such as "36.2°". Nothing when it isn't one. */
export function angleOf(value: string): number | undefined {
  const m = /^(-?\d+(?:\.\d+)?)\s*°$/.exec(value.trim());
  return m ? Number(m[1]) : undefined;
}

/** The demo words the two robots' piece reads. */
const ROBOT_CLIP_WORDS = [
  "label",
  "arm",
  "armNote",
  "pusher",
  "pusherNote",
  "caption",
  "armAlt",
  "pusherAlt",
  "armClip",
  "armStill",
  "pusherClip",
  "pusherStill",
  "play",
  "pause",
] as const;

/** The words the two robots' piece needs. It's hidden unless every one is there. */
export function robotClipsReady(p: Project): boolean {
  return ROBOT_CLIP_WORDS.every((k) => demoWord(p, k).trim() !== "");
}

/**
 * How wide a step block starts before it grows. Four steps sit two by two, as in
 * the two robots and ping pong designs; three and five sit in one row where they fit.
 */
export function stepBasis(n: number): "pair" | "row" {
  return n === 4 ? "pair" : "row";
}

/** Grokking's addition table (design/SPEC.md): 48 × 16, wrapping at 5 to 31, opening at 13. */
export const MOD_GRID = { columns: 48, rows: 16, min: 5, max: 31, start: 13 } as const;

/** The words the ping pong game needs, on the home card and its page. */
export const PONG_WORDS = ["play", "stop", "again", "you", "agent", "won", "lost", "to", "tableAlt", "loading", "failed", "retry"] as const;

/** Whether the ping pong game has all its words. It's hidden unless every one is there. */
export function pongReady(p: Project): boolean {
  return [...PONG_WORDS, "label", "hint"].every((k) => demoWord(p, k).trim() !== "");
}

/** The words grokking's piece needs. It's hidden unless every one is there. */
export function modGridReady(p: Project): boolean {
  return ["label", "gridAlt", "slider", "sliderLabel"].every((k) => demoWord(p, k).trim() !== "");
}
