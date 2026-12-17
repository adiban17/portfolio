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

/**
 * The page's grid shades in steps rather than smoothly (design/source/project-grokking.html):
 * the lightest answers stay ground, the rest fall into four bands up to full ink.
 */
export const SHADE_BANDS = [0.2, 0.42, 0.66, 1] as const;

/** Which band a shade falls in, or nothing when it stays ground. */
export function shadeBand(shade: number): number | undefined {
  if (shade <= 0.12) return undefined;
  if (shade > 0.85) return SHADE_BANDS[3];
  if (shade > 0.6) return SHADE_BANDS[2];
  if (shade > 0.35) return SHADE_BANDS[1];
  return SHADE_BANDS[0];
}

/**
 * The page's addition table as one SVG path per band, each cell a square 0.92 wide
 * so a thin gap of ground shows between them. Paths come in SHADE_BANDS order.
 */
export function gridPaths(columns: number, rows: number, n: number): string[] {
  const paths = SHADE_BANDS.map(() => "");
  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < columns; col++) {
      const band = shadeBand(gridShade(row, col, n));
      if (band === undefined) continue;
      paths[SHADE_BANDS.findIndex((b) => b === band)] += `M${col + 0.04} ${row + 0.04}h.92v.92h-.92z`;
    }
  }
  return paths;
}
