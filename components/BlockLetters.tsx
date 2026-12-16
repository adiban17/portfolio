import { layoutWord, LETTER_FILL_RULE } from "@/lib/block-letters";

type Props = {
  /** ADITYA, BANERJEE or any letters in lib/letters.json. */
  text: string;
  /** Space between letters, in letter units (the grid is 120 high). */
  gap?: number;
  /** Read out to screen readers. Without it the letters are decoration. */
  label?: string;
  className?: string;
};

/** Block letters filled with the current text colour. */
export function BlockLetters({ text, gap = 0, label, className }: Props) {
  const { width, height, glyphs } = layoutWord(text, gap);
  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      className={className}
      fill="currentColor"
      {...(label ? { role: "img", "aria-label": label } : { "aria-hidden": true })}
      focusable="false"
    >
      {glyphs.map((g, i) => (
        <path
          key={i}
          transform={g.x ? `translate(${g.x} 0)` : undefined}
          d={g.path}
          fillRule={LETTER_FILL_RULE}
        />
      ))}
    </svg>
  );
}
