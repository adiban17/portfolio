import type { CSSProperties } from "react";

type Props = { count: number; start: string; end: string; open: string };

/**
 * One slate block for each month worked, then a wide green one for the next team.
 * The labels share the blocks' grid. On narrow screens the last month's label
 * ends at its block instead of starting there, so it never runs into the green label.
 */
export function MonthBlocks({ count, start, end, open }: Props) {
  if (count < 1) return null;
  const half = Math.max(1, Math.floor(count / 2));
  const grid = {
    gridTemplateColumns: `repeat(${count}, minmax(0, 1fr)) minmax(0, 2fr)`,
    "--start-to": half + 1,
    "--end-from": half + 1,
    "--end-last": count,
    "--open-col": count + 1,
  } as CSSProperties;
  const row = "grid gap-x-month-gap";
  return (
    <div>
      <div className={row} style={grid} aria-hidden="true">
        {Array.from({ length: count }, (_, i) => (
          <div key={i} className="h-month-block bg-slate" />
        ))}
        <div className="h-month-block bg-green" />
      </div>
      <p className={`${row} m-0 mt-3 text-month`} style={grid}>
        <span className="col-start-1 col-end-(--start-to)">{start}</span>
        {count > 1 ? (
          <span className="col-start-(--end-from) col-end-(--open-col) pr-3 text-right wide:col-start-(--end-last) wide:pr-0 wide:text-left">
            {end}
          </span>
        ) : null}
        <span className="col-start-(--open-col)">{open}</span>
      </p>
    </div>
  );
}
