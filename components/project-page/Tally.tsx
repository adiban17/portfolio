import { tallyLayout } from "@/lib/project-page";

type SquaresProps = { right: number; blank: number; perRow: number; size: number; step: number };

/** One square per figure: filled ink when right, outlined when left blank. Goes inside an svg. */
export function TallySquares({ right, blank, perRow, size, step }: SquaresProps) {
  const { squares } = tallyLayout(right + blank, perRow, size, step);
  return squares.map(({ x, y }, i) =>
    i < right ? (
      <rect key={i} x={x} y={y} width={size} height={size} className="fill-ink" />
    ) : (
      <rect
        key={i}
        x={x + 0.75}
        y={y + 0.75}
        width={size - 1.5}
        height={size - 1.5}
        className="fill-none stroke-ink"
        strokeWidth={1.5}
      />
    ),
  );
}

/** The svg's box for a tally, so it scales to the width it's given. */
export function tallySvgProps(total: number, perRow: number, size: number, step: number) {
  const { width, height } = tallyLayout(total, perRow, size, step);
  return { viewBox: `0 0 ${width} ${height}`, className: "block h-auto w-full" };
}

/** The squares on a project page, as in design/source/project-quorum.html. */
const PAGE_TALLY = { perRow: 30, size: 18, step: 22 };

type Props = { right: number; blank: number; alt: string };

/**
 * A project page's tally. The drawing is hidden from screen readers, which read `alt` instead,
 * so without `alt` the whole tally is hidden.
 */
export function Tally({ right, blank, alt }: Props) {
  if (right + blank <= 0 || !alt.trim()) return null;
  return (
    <div className="max-w-results">
      <svg {...tallySvgProps(right + blank, PAGE_TALLY.perRow, PAGE_TALLY.size, PAGE_TALLY.step)} aria-hidden="true">
        <TallySquares right={right} blank={blank} {...PAGE_TALLY} />
      </svg>
      <p className="sr-only">{alt}</p>
    </div>
  );
}
