import { Hanken_Grotesk, Newsreader } from "next/font/google";

// Downloaded at build time and served from our own site.
export const newsreader = Newsreader({
  subsets: ["latin"],
  style: ["normal", "italic"],
  axes: ["opsz"],
  variable: "--nf-newsreader",
  display: "swap",
});

export const hanken = Hanken_Grotesk({
  subsets: ["latin"],
  variable: "--nf-hanken",
  display: "swap",
});
