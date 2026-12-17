import type { CategoryId } from "@/content/projects";

type Shape = { columns: number; rows: number; cells: readonly (readonly [number, number])[] };

/** Each category's small block shape, as in design/source/projects.html. Cells are [column, row]. */
export const categoryShapes: Record<CategoryId, Shape> = {
  "machine-learning": { columns: 3, rows: 2, cells: [[0, 0], [1, 0], [2, 0], [1, 1]] },
  "ai-engineering": { columns: 3, rows: 2, cells: [[0, 0], [0, 1], [1, 1], [2, 1]] },
  hackathons: { columns: 3, rows: 2, cells: [[1, 0], [2, 0], [0, 1], [1, 1]] },
  learning: { columns: 2, rows: 2, cells: [[0, 0], [1, 0], [0, 1], [1, 1]] },
};

type Props = {
  category: CategoryId;
  /** The size of one block, in px. */
  unit: number;
  className?: string;
};

/** A category's block shape, drawn in the current text colour. */
export function BlockShape({ category, unit, className = "" }: Props) {
  const { columns, rows, cells } = categoryShapes[category];
  return (
    <svg
      width={columns * unit}
      height={rows * unit}
      viewBox={`0 0 ${columns} ${rows}`}
      aria-hidden="true"
      shapeRendering="crispEdges"
      className={`block flex-none ${className}`.trim()}
    >
      {cells.map(([x, y]) => (
        <rect key={`${x}-${y}`} x={x} y={y} width={1.01} height={1.01} className="fill-current" />
      ))}
    </svg>
  );
}
