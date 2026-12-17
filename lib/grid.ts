/**
 * Grokking's addition table: each cell is (row + column) mod n, shaded from
 * ground (0) to ink (n - 1). Returns how far along that is, from 0 to 1.
 */
export function gridShade(row: number, col: number, n: number): number {
  if (n < 2) return 0;
  return ((row + col) % n) / (n - 1);
}

/** The shade as a CSS colour, mixed from the theme's ground and ink. */
export const shadeColour = (shade: number) =>
  `color-mix(in srgb, var(--color-ink) ${Math.round(shade * 1000) / 10}%, var(--color-ground))`;
