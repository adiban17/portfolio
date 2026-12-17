/** The site's colours, as in design/SPEC.md. Must match @theme in app/globals.css. */
export type ThemeColour = { name: string; value: string };

export const colours: ThemeColour[] = [
  { name: "ground", value: "#E8EDF0" },
  { name: "paper", value: "#FFFFFF" },
  { name: "ink", value: "#15243B" },
  { name: "slate", value: "#8799AE" },
  { name: "green", value: "#8EEA93" },
  { name: "blue", value: "#2F55FF" },
  { name: "blue-dark", value: "#1E3FDB" },
  { name: "table-blue", value: "#2747E0" },
  { name: "muted", value: "#4B5B70" },
  { name: "strip", value: "#DCE4E9" },
  { name: "track", value: "#D7E0E6" },
  { name: "slot", value: "#D3F3D8" },
  { name: "slot-text", value: "#2C5140" },
  { name: "line-green", value: "#57CF66" },
  { name: "footer-letters", value: "#263A58" },
  { name: "on-ink", value: "#B9C6D6" },
  { name: "on-blue", value: "#E5EAFF" },
  { name: "on-green", value: "#1F4A36" },
  { name: "edge", value: "#C2CED7" },
  { name: "step-1", value: "#C9D4DE" },
  { name: "step-4-2", value: "#A9B8C7" },
  { name: "step-5-2", value: "#B2C0CE" },
  { name: "step-5-3", value: "#9CADBE" },
  { name: "now-slate", value: "#BFCCD8" },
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
