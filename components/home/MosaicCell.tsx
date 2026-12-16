import type { CSSProperties, ReactNode } from "react";

type Props = {
  /** Where the cell sits in its card's grid in the wide layout, as grid-area (row / column / row / column). */
  area: string;
  /** Narrow layout: "full" spans both columns, "square" takes one column and stays square. */
  shape: "full" | "square";
  className?: string;
  children: ReactNode;
};

/** One part of a mosaic card. A plain component, so the client pieces can use it too. */
export function MosaicCell({ area, shape, className = "", children }: Props) {
  const narrow = shape === "full" ? "col-span-2" : "aspect-square";
  return (
    <div
      className={`min-h-0 min-w-0 wide:aspect-auto wide:[grid-area:var(--area)] ${narrow} ${className}`.trim()}
      style={{ "--area": area } as CSSProperties}
    >
      {children}
    </div>
  );
}

/** A cell that holds words: the card's padding, laid out as a column. */
export const textCell = "flex flex-col p-card";
