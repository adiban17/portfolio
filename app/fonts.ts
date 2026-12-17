import { Hanken_Grotesk, Newsreader } from "next/font/google";

// Downloaded at build time and served from our own site. No italic: nothing on
// the public site is italic, and it was being preloaded on every page. next/font
// adds fallback fonts sized to match, so text keeps its place while these load.
export const newsreader = Newsreader({
  subsets: ["latin"],
  style: ["normal"],
  axes: ["opsz"],
  variable: "--nf-newsreader",
  display: "swap",
});

export const hanken = Hanken_Grotesk({
  subsets: ["latin"],
  variable: "--nf-hanken",
  display: "swap",
});
