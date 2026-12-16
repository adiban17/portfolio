import letters from "./letters.json";

export type BlockLetter = keyof typeof letters.letters;

export const LETTER_HEIGHT = letters.height;
export const LETTER_FILL_RULE = letters.fillRule as "evenodd";
export const HERO_GAP = letters.heroGap;
export const FOOTER_GAP = letters.footerGap;

export type PlacedLetter = { letter: BlockLetter; x: number; path: string };
export type WordLayout = { width: number; height: number; glyphs: PlacedLetter[] };

export function isBlockLetter(ch: string): ch is BlockLetter {
  return Object.hasOwn(letters.letters, ch);
}

/** Places each letter of `word` on one line, `gap` units apart. */
export function layoutWord(word: string, gap = 0): WordLayout {
  const glyphs: PlacedLetter[] = [];
  let x = 0;
  for (const ch of word.toUpperCase()) {
    if (!isBlockLetter(ch)) {
      throw new Error(`No block letter for "${ch}" in "${word}"`);
    }
    if (glyphs.length > 0) x += gap;
    const { width, path } = letters.letters[ch];
    glyphs.push({ letter: ch, x, path });
    x += width;
  }
  if (glyphs.length === 0) throw new Error("layoutWord needs at least one letter");
  return { width: x, height: LETTER_HEIGHT, glyphs };
}
