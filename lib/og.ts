/**
 * Link preview images: sizes, the safe area and where everything sits.
 * Plain values so tests can check that nothing important sits near an edge,
 * where some apps crop. The image files only draw what this returns.
 */
import { layoutWord, LETTER_HEIGHT } from "./block-letters";
import { darkTones, themeColour, type Tone } from "./theme";

export { themeColour };

export const OG_SIZE = { width: 1200, height: 630 } as const;

/** Everything important stays at least this far in from the edges. */
export const SAFE = { x: 80, y: 64 } as const;

export type Box = { x: number; y: number; width: number; height: number };

/** Background and text colours for a preview in one of the site's tones. */
export function toneColours(tone: Tone) {
  const dark = darkTones.has(tone);
  return {
    background: themeColour(tone),
    text: themeColour(dark ? "paper" : "ink"),
  };
}

/** The main preview: ADITYA in block letters with both A's green, the headline under it. */
export function homeLayout() {
  const word = layoutWord("ADITYA", 34);
  const width = 920;
  const scale = width / word.width;
  const lettersHeight = Math.round(LETTER_HEIGHT * scale);
  const gap = 54;
  const headline = { size: 54, lineHeight: 1.1, lines: 2 };
  const headlineHeight = Math.ceil(headline.size * headline.lineHeight * headline.lines);
  const total = lettersHeight + gap + headlineHeight;
  const x = (OG_SIZE.width - width) / 2;
  const y = Math.round((OG_SIZE.height - total) / 2);
  return {
    word,
    /** Which letters are green: both A's. */
    green: word.glyphs.map((g) => g.letter === "A"),
    letters: { x, y, width, height: lettersHeight } satisfies Box,
    headline: { x, y: y + lettersHeight + gap, width, height: headlineHeight, ...headline },
  };
}

/** A project's preview: block A and my name at the top, the project's title at the bottom. */
export function projectLayout() {
  const width = OG_SIZE.width - SAFE.x * 2;
  const name = { x: SAFE.x, y: SAFE.y, width, height: 44, logo: 40, size: 30 };
  const title = { size: 76, lineHeight: 1.04, lines: 3 };
  const titleHeight = Math.ceil(title.size * title.lineHeight * title.lines);
  return {
    name,
    title: { x: SAFE.x, y: OG_SIZE.height - SAFE.y - titleHeight, width, height: titleHeight, ...title },
  };
}

/** True when a box sits wholly inside the safe area. */
export function insideSafeArea(b: Box): boolean {
  return (
    b.x >= SAFE.x &&
    b.y >= SAFE.y &&
    b.x + b.width <= OG_SIZE.width - SAFE.x &&
    b.y + b.height <= OG_SIZE.height - SAFE.y
  );
}
