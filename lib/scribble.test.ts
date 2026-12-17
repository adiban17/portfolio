import { describe, expect, it } from "vitest";
import { readDrawing } from "./letter-net";
import { SCRIBBLE } from "./scribble";

describe("the 404 scribble", () => {
  it("stays on the pad", () => {
    for (const [x, y] of SCRIBBLE.flat()) {
      expect(x).toBeGreaterThanOrEqual(4);
      expect(x).toBeLessThanOrEqual(96);
      expect(y).toBeGreaterThanOrEqual(4);
      expect(y).toBeLessThanOrEqual(96);
    }
  });

  it("is not recognised by the real network, so the pad's “?” is honest", () => {
    const reading = readDrawing(SCRIBBLE);
    expect(reading).not.toBeNull();
    expect(reading!.recognised).toBe(false);
  });
});
