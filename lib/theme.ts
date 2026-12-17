/** The site's colours, as in design/SPEC.md. Must match @theme in app/globals.css. */
export type ThemeColour = { name: string; value: string; use: string };

export const colours: ThemeColour[] = [
  { name: "ground", value: "#E8EDF0", use: "Page background, node fill" },
  { name: "paper", value: "#FFFFFF", use: "White cards, drawing pad" },
  { name: "ink", value: "#15243B", use: "Text, dark cards, footer" },
  { name: "slate", value: "#8799AE", use: "Hidden layers, month blocks, comparison bars" },
  { name: "green", value: "#8EEA93", use: "Output" },
  { name: "blue", value: "#2F55FF", use: "Input, main buttons, focus ring" },
  { name: "blue-dark", value: "#1E3FDB", use: "Main button hover" },
  { name: "table-blue", value: "#2747E0", use: "Ping pong table" },
  { name: "muted", value: "#4B5B70", use: "Secondary text on ground or paper" },
  { name: "strip", value: "#DCE4E9", use: "Message strip under the hero" },
  { name: "track", value: "#D7E0E6", use: "Empty part of a result bar" },
  { name: "slot", value: "#D3F3D8", use: "Fill of an open slot" },
  { name: "slot-text", value: "#2C5140", use: "Secondary text in an open slot" },
  { name: "line-green", value: "#57CF66", use: "Winning connections in the hero" },
  { name: "footer-letters", value: "#263A58", use: "BANERJEE in the footer" },
  { name: "on-ink", value: "#B9C6D6", use: "Secondary text on ink" },
  { name: "on-blue", value: "#E5EAFF", use: "Secondary text on blue" },
  { name: "on-green", value: "#1F4A36", use: "Secondary text on green" },
  { name: "edge", value: "#C2CED7", use: "Outline of a ground box on ground" },
  { name: "step-1", value: "#C9D4DE", use: "First step block (3, 4 and 5 steps)" },
  { name: "step-4-2", value: "#A9B8C7", use: "Second of 4 step blocks" },
  { name: "step-5-2", value: "#B2C0CE", use: "Second of 5 step blocks" },
  { name: "step-5-3", value: "#9CADBE", use: "Third of 5 step blocks" },
  { name: "now-slate", value: "#BFCCD8", use: "Light slate card on the Now page" },
];

/** A colour from the theme by name, e.g. "ink" → "#15243B". For places that can't use the CSS theme. */
export function themeColour(name: string): string {
  const found = colours.find((c) => c.name === name);
  if (!found) throw new Error(`No theme colour called "${name}"`);
  return found.value;
}

/** The colour behind each kind of surface, with the text colour that goes on it. */
export type Tone = "ground" | "paper" | "green" | "ink" | "blue";
export const darkTones: ReadonlySet<Tone> = new Set(["ink", "blue"]);

/** The footer's colour. Every page ends on it (components/Footer.tsx, a test checks). */
export const FOOTER_TONE: Tone = "ink";

/** WCAG contrast ratio between two "#RRGGBB" colours, from 1 to 21. */
export function contrastRatio(a: string, b: string): number {
  const lum = (hex: string) => {
    const [r, g, bl] = [1, 3, 5].map((i) => {
      const c = parseInt(hex.slice(i, i + 2), 16) / 255;
      return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * r + 0.7152 * g + 0.0722 * bl;
  };
  const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}
