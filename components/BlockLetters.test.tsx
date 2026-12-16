import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { BlockLetters } from "./BlockLetters";

describe("BlockLetters", () => {
  it("draws every letter with evenodd so the holes in A, B, D and R stay open", () => {
    const html = renderToStaticMarkup(<BlockLetters text="BADR" />);
    const paths = html.match(/<path [^>]*>/g) ?? [];
    expect(paths).toHaveLength(4);
    for (const p of paths) expect(p).toContain('fill-rule="evenodd"');
  });

  it("is hidden from screen readers unless it has a label", () => {
    expect(renderToStaticMarkup(<BlockLetters text="A" />)).toContain('aria-hidden="true"');
    const labelled = renderToStaticMarkup(<BlockLetters text="ADITYA" gap={34} label="Aditya" />);
    expect(labelled).toContain('role="img"');
    expect(labelled).toContain('aria-label="Aditya"');
    expect(labelled).toContain('viewBox="0 0 800 120"');
  });
});
