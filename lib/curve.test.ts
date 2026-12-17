import { describe, expect, it } from "vitest";
import { grokkingCurve, type CurvePoint } from "@/content/grokking-curve";
import { firstStepAtOrAbove, linePath, plotted, stepRange, stepTicks, stepX } from "./curve";

describe("my grokking run", () => {
  // The repo's README: train ≥ 99% at step 400, validation ≥ 99% at step 2,700.
  it("memorised by step 400 and clicked at step 2,700", () => {
    expect(firstStepAtOrAbove(grokkingCurve, "train", 0.99)).toBe(400);
    expect(firstStepAtOrAbove(grokkingCurve, "test", 0.99)).toBe(2700);
  });

  it("runs from step 1 to 20,000, every 100 steps", () => {
    expect(grokkingCurve).toHaveLength(201);
    expect(grokkingCurve[0][0]).toBe(1);
    expect(grokkingCurve.at(-1)?.[0]).toBe(20000);
  });
});

const tiny: CurvePoint[] = [
  [1, 0, 0],
  [100, 0.5, 0],
  [1000, 1, 0.5],
  [10000, 1, 1],
];

describe("the step axis", () => {
  it("starts at step 100 and is logarithmic", () => {
    expect(plotted(tiny)).toHaveLength(3);
    expect(stepRange(tiny)).toEqual([100, 10000]);
    expect(stepX(100, [100, 10000])).toBe(0);
    expect(stepX(1000, [100, 10000])).toBeCloseTo(0.5);
    expect(stepX(10000, [100, 10000])).toBe(1);
  });

  it("puts a tick at each power of ten", () => {
    expect(stepTicks([100, 20000])).toEqual([100, 1000, 10000]);
  });
});

describe("linePath", () => {
  it("draws accuracy 1 at the top", () => {
    expect(linePath(tiny, "train", 200, 100)).toBe("M0 50L100 0L200 0");
    expect(linePath(tiny, "test", 200, 100)).toBe("M0 100L100 50L200 0");
  });
});

describe("firstStepAtOrAbove", () => {
  it("says nothing when the level is never reached", () => {
    expect(firstStepAtOrAbove(tiny, "test", 1.1)).toBeUndefined();
  });
});
