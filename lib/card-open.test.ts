import { describe, expect, it } from "vitest";
import { IDLE, RECT, openShapes, openStep, type OpenState } from "./card-open";
import { mosaicCards, polygonPoints } from "./mosaic";

describe("openShapes", () => {
  it("morphs each T-shaped card into a shape with the same number of points", () => {
    for (const card of mosaicCards) {
      const { from, to } = openShapes(card.clip, card.end);
      expect(from).toBe(card.clip);
      expect(to).toBe(card.end);
      expect(polygonPoints(to), card.id).toHaveLength(polygonPoints(from).length);
    }
  });

  it("grows a card with no shape as a rectangle into a rectangle", () => {
    expect(openShapes("none", undefined)).toEqual({ from: RECT, to: RECT });
    // The narrow mosaic has an end shape, but no clip, so it can't morph into it.
    expect(openShapes("none", mosaicCards[0].end)).toEqual({ from: RECT, to: RECT });
    expect(polygonPoints(RECT)).toHaveLength(4);
  });
});

const run = (events: Parameters<typeof openStep>[1][], start: OpenState = IDLE) => {
  let state = start;
  const effects: string[] = [];
  for (const e of events) {
    const r = openStep(state, e);
    state = r.state;
    if (r.effect !== "none") effects.push(r.effect);
  }
  return { state, effects };
};

describe("openStep", () => {
  const start = { type: "start", href: "/projects/quorum", from: "/" } as const;

  it("grows, asks for the page, then arrives", () => {
    expect(run([start, { type: "grown" }, { type: "path", path: "/projects/quorum" }])).toEqual({
      state: IDLE,
      effects: ["push", "arrive"],
    });
  });

  it("ignores a second click while opening", () => {
    const r = run([start, { ...start, href: "/projects/grokking" }, { type: "grown" }]);
    expect(r.effects).toEqual(["push"]);
    expect(r.state).toMatchObject({ phase: "waiting", href: "/projects/quorum" });
  });

  it("stops without asking for the page when Back is pressed while growing", () => {
    expect(run([start, { type: "history" }, { type: "grown" }])).toEqual({ state: IDLE, effects: ["clear"] });
  });

  it("gets out of the way when Back is pressed while waiting", () => {
    expect(run([start, { type: "grown" }, { type: "history" }])).toEqual({ state: IDLE, effects: ["push", "clear"] });
  });

  it("opens the link normally when the page takes too long", () => {
    expect(run([start, { type: "grown" }, { type: "give-up" }])).toEqual({
      state: IDLE,
      effects: ["push", "load-normally"],
    });
    // Too late to matter once the page has arrived.
    expect(run([start, { type: "grown" }, { type: "path", path: "/projects/quorum" }, { type: "give-up" }]).effects).toEqual([
      "push",
      "arrive",
    ]);
  });

  it("clears the layer if the address goes somewhere else", () => {
    expect(run([start, { type: "grown" }, { type: "path", path: "/now" }]).effects).toEqual(["push", "clear"]);
    // The page it started on re-rendering is not a change.
    expect(run([start, { type: "path", path: "/" }]).state.phase).toBe("growing");
  });
});
