import type { CurvePoint } from "@/content/grokking-curve";

/**
 * Maths for the grokking training curve. Steps run on a log scale, from the first
 * logged step past 1 (the curve's first point, step 1, sits where step 100 does) to
 * the last; accuracy runs from 0 at the bottom to 1 at the top.
 */

export type Series = "train" | "test";
const column: Record<Series, 1 | 2> = { train: 1, test: 2 };

/** The points the chart draws: everything from step 100 on. */
export const plotted = (points: readonly CurvePoint[]) => points.filter(([step]) => step >= 100);

/** The range of steps on the axis. */
export function stepRange(points: readonly CurvePoint[]): [number, number] {
  const shown = plotted(points);
  return shown.length ? [shown[0][0], shown[shown.length - 1][0]] : [100, 100];
}

/** Where a step sits across the chart, from 0 at the left to 1 at the right. */
export function stepX(step: number, [from, to]: [number, number]): number {
  if (to <= from) return 0;
  return (Math.log10(step) - Math.log10(from)) / (Math.log10(to) - Math.log10(from));
}

/** One series as an SVG path in a width × height box, accuracy 1 at the top. */
export function linePath(points: readonly CurvePoint[], series: Series, width: number, height: number): string {
  const range = stepRange(points);
  const round = (v: number) => Math.round(v * 100) / 100;
  return plotted(points)
    .map((p, i) => `${i === 0 ? "M" : "L"}${round(stepX(p[0], range) * width)} ${round((1 - p[column[series]]) * height)}`)
    .join("");
}

/** The first logged step where a series reaches `level`, or nothing if it never does. */
export function firstStepAtOrAbove(points: readonly CurvePoint[], series: Series, level: number): number | undefined {
  return points.find((p) => p[column[series]] >= level)?.[0];
}

/** Ticks along the step axis: each power of ten inside the range. */
export function stepTicks([from, to]: [number, number]): number[] {
  const ticks: number[] = [];
  for (let t = 10 ** Math.ceil(Math.log10(from)); t <= to; t *= 10) ticks.push(t);
  return ticks;
}
