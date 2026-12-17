/** How the tilted "in progress" cards on /now sit, from design/source/now.html. */

/** The tilt of each card in the design, in degrees, in order. Repeats past four. */
export const DESIGN_ANGLES = [-2.6, 3.2, 2.2, -1.8] as const;

/** A card alone on the last row is very wide, so it tilts less: its far edge would otherwise reach the row above. */
export const LONE_ANGLE = 1.2;

export type CardSpot = { angle: number; size: "wide" | "narrow" | "full" };

/**
 * Cards go two to a row, wide then narrow, then narrow then wide, as in the design.
 * An odd card out takes the whole last row and tilts against the card before it.
 */
export function nowCardSpots(count: number): CardSpot[] {
  const spots: CardSpot[] = [];
  for (let i = 0; i < count; i++) {
    const lone = i === count - 1 && count % 2 === 1;
    if (lone) {
      const before = spots[i - 1]?.angle ?? 1;
      spots.push({ angle: before > 0 ? -LONE_ANGLE : LONE_ANGLE, size: "full" });
      continue;
    }
    const row = Math.floor(i / 2);
    const first = i % 2 === 0;
    spots.push({ angle: DESIGN_ANGLES[i % DESIGN_ANGLES.length], size: first === (row % 2 === 0) ? "wide" : "narrow" });
  }
  return spots;
}

/** Columns for "Just landed" on wide screens: one row up to four, then rows of three or four that come out even. */
export function landedColumns(count: number): number {
  if (count <= 4) return Math.max(1, count);
  if (count <= 6) return 3;
  return 4;
}
