import { describe, expect, it } from "vitest";
import { MOSAIC_GRID, MOSAIC_INSET, mosaicCards, polygonPoints } from "./mosaic";

/** Is (x, y) inside the polygon? Ray casting. */
function inside(x: number, y: number, pts: { x: number; y: number }[]) {
  let hit = false;
  for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
    const a = pts[i];
    const b = pts[j];
    if (a.y > y !== b.y > y && x < ((b.x - a.x) * (y - a.y)) / (b.y - a.y) + a.x) hit = !hit;
  }
  return hit;
}

/** A card's polygon, moved into mosaic grid cells (0 to 4 each way). */
const inGrid = (card: (typeof mosaicCards)[number]) =>
  polygonPoints(card.clip).map((p) => ({
    x: ((card.box.left + (p.x * card.box.width) / 100) / 100) * MOSAIC_GRID,
    y: ((card.box.top + (p.y * card.box.height) / 100) / 100) * MOSAIC_GRID,
  }));

describe("mosaic", () => {
  it("covers every one of the 16 cells exactly once", () => {
    const shapes = mosaicCards.map((c) => ({ id: c.id, pts: inGrid(c) }));
    for (let row = 0; row < MOSAIC_GRID; row++) {
      for (let col = 0; col < MOSAIC_GRID; col++) {
        const owners = shapes.filter((s) => inside(col + 0.5, row + 0.5, s.pts)).map((s) => s.id);
        expect(owners, `cell row ${row}, column ${col}`).toHaveLength(1);
      }
    }
  });

  it("gives each card four cells, as a T", () => {
    for (const card of mosaicCards) {
      const pts = inGrid(card);
      let cells = 0;
      for (let r = 0; r < MOSAIC_GRID; r++) for (let c = 0; c < MOSAIC_GRID; c++) if (inside(c + 0.5, r + 0.5, pts)) cells++;
      expect(cells, card.id).toBe(4);
    }
  });

  it("keeps each card's points on its own grid lines, inset by 5px", () => {
    for (const card of mosaicCards) {
      for (const p of polygonPoints(card.clip)) {
        // Every corner sits on a cell edge of the card's own grid…
        expect(Math.abs(Math.round((p.x / 100) * card.grid.columns) - (p.x / 100) * card.grid.columns)).toBeLessThan(0.02);
        expect(Math.abs(Math.round((p.y / 100) * card.grid.rows) - (p.y / 100) * card.grid.rows)).toBeLessThan(0.02);
        // …pulled in by 5px.
        expect(Math.abs(p.dx)).toBe(MOSAIC_INSET);
        expect(Math.abs(p.dy)).toBe(MOSAIC_INSET);
      }
    }
  });

  it("can morph each card into the full window: same number of points", () => {
    for (const card of mosaicCards) {
      expect(polygonPoints(card.end), card.id).toHaveLength(polygonPoints(card.clip).length);
    }
  });

  it("ends each morph as the full rectangle", () => {
    for (const card of mosaicCards) {
      const pts = polygonPoints(card.end);
      const xs = pts.map((p) => p.x);
      const ys = pts.map((p) => p.y);
      expect([Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)], card.id).toEqual([0, 100, 0, 100]);
    }
  });
});
