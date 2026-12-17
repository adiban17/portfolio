import type { CSSProperties } from "react";
import type { CurvePoint } from "@/content/grokking-curve";
import { firstStepAtOrAbove, linePath, stepRange, stepTicks, stepX } from "@/lib/curve";

/** The level counted as "got it": the repo's README uses 99% too. */
const LEVEL = 0.99;
/** The drawing's own units. It stretches to the box, and its strokes keep their width. */
const W = 1000;
const H = W / 1.9;

export type CurveWords = {
  train: string;
  test: string;
  steps: string;
  memorised: string;
  clicked: string;
  /** "step", before the number under each mark. */
  step: string;
};

type Props = { points: readonly CurvePoint[]; alt: string; words: CurveWords };

const count = (n: number) => n.toLocaleString("en-US");
const across = (x: number): CSSProperties => ({ left: `${x * 100}%` });

/**
 * My grokking run: training accuracy in slate, test accuracy in green, steps on a
 * log scale, with the step it memorised and the step it clicked marked. The lines
 * are drawn from the data; the marks are found in it, never typed in. Screen readers
 * get the result as words instead of the drawing.
 */
export function TrainingCurve({ points, alt, words }: Props) {
  if (points.length < 2) return null;
  const range = stepRange(points);
  const marks = [
    { step: firstStepAtOrAbove(points, "train", LEVEL), name: words.memorised },
    { step: firstStepAtOrAbove(points, "test", LEVEL), name: words.clicked },
  ].filter((m): m is { step: number; name: string } => m.step !== undefined);

  return (
    <figure className="m-0 w-full max-w-results bg-paper p-5 font-sans text-small">
      <figcaption className="sr-only">{alt}</figcaption>
      <div aria-hidden="true">
        <ul className="m-0 flex list-none flex-wrap gap-x-6 gap-y-1 p-0 text-ink">
          <li className="flex items-center gap-2">
            <span className="h-1 w-6 rounded-full bg-slate" />
            {words.train}
          </li>
          <li className="flex items-center gap-2">
            <span className="h-1 w-6 rounded-full bg-line-green" />
            {words.test}
          </li>
        </ul>

        <div className="mt-4 grid grid-cols-[auto_minmax(0,1fr)] gap-x-2.5">
          {/* The two marks, named above the drawing so they never sit on a line. */}
          <div className="col-start-2 relative h-12">
            {/* The first mark reads to the left of its line and the second to the right, so on a phone they never meet. */}
            {marks.map((m, i) => (
              <span
                key={m.name}
                className={`absolute bottom-1 leading-tight text-ink ${i === 0 ? "-translate-x-full pr-1.5 text-right" : "pl-1.5"}`}
                style={across(stepX(m.step, range))}
              >
                {m.name}
                <br />
                <span className="text-muted">{words.step} {count(m.step)}</span>
              </span>
            ))}
          </div>

          <div className="relative text-right text-muted">
            {[1, 0.5, 0].map((a) => (
              <span key={a} className="absolute right-0 block h-0 -translate-y-[0.75em]" style={{ top: `${(1 - a) * 100}%` }}>
                {Math.round(a * 100)}%
              </span>
            ))}
            {/* Holds the column open as wide as its longest label. */}
            <span className="invisible">100%</span>
          </div>
          <div className="relative aspect-curve">
            <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" className="absolute inset-0 size-full overflow-visible">
              {[0, 0.5, 1].map((a) => (
                <line key={a} x1={0} x2={W} y1={a * H} y2={a * H} className="stroke-edge" strokeWidth={1} vectorEffect="non-scaling-stroke" />
              ))}
              {marks.map((m) => {
                const x = stepX(m.step, range) * W;
                return (
                  <line key={m.name} x1={x} x2={x} y1={0} y2={H} className="stroke-ink" strokeWidth={1.5} strokeDasharray="4 4" vectorEffect="non-scaling-stroke" />
                );
              })}
              <path d={linePath(points, "train", W, H)} fill="none" className="stroke-slate" strokeWidth={2.5} strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
              {/* Test on top: where both reach 100%, green shows that it caught up. */}
              <path d={linePath(points, "test", W, H)} fill="none" className="stroke-line-green" strokeWidth={2.5} strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
            </svg>
          </div>

          <div className="col-start-2 relative h-7 text-muted">
            {stepTicks(range).map((t) => (
              <span key={t} className="absolute top-1 -translate-x-1/2" style={across(stepX(t, range))}>
                {count(t)}
              </span>
            ))}
          </div>
          <p className="col-start-2 m-0 mt-1 text-muted">{words.steps}</p>
        </div>
      </div>
    </figure>
  );
}
