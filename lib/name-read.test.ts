import { describe, expect, it } from "vitest";
import { createNameRead } from "./name-read";

describe("reading my name by itself", () => {
  it("happens on the first showing of home", () => {
    expect(createNameRead().shouldStart(false)).toBe(true);
  });

  it("never happens with reduced motion", () => {
    expect(createNameRead().shouldStart(true)).toBe(false);
  });

  it("happens once per visit", () => {
    const read = createNameRead();
    read.shouldStart(false);
    read.settle(); // the read began
    expect(read.shouldStart(false)).toBe(false); // home shown again
  });

  it("doesn't wipe a drawing made straight away: touch the pad, leave, come back", () => {
    const read = createNameRead();
    expect(read.shouldStart(false)).toBe(true); // home shows, the read is scheduled for 0.9s later
    read.settle(); // the visitor touches the pad before then, which cancels it
    // They leave and come back: home is shown again and its effects run again.
    expect(read.shouldStart(false)).toBe(false);
  });
});
