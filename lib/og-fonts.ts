import { readFile } from "node:fs/promises";
import { join } from "node:path";

const font = (file: string) => readFile(join(process.cwd(), "assets/fonts", file));

/**
 * The site's two typefaces as static files, for link preview images.
 * The site itself loads them through next/font, whose files the image renderer can't read.
 */
const files = Promise.all([
  font("Newsreader-72pt-Regular.ttf"),
  font("HankenGrotesk-Medium.ttf"),
  font("HankenGrotesk-SemiBold.ttf"),
]);

export async function ogFonts() {
  const [newsreader, hankenMedium, hankenSemiBold] = await files;
  return [
    { name: "Newsreader", data: newsreader, weight: 400 as const, style: "normal" as const },
    { name: "Hanken Grotesk", data: hankenMedium, weight: 500 as const, style: "normal" as const },
    { name: "Hanken Grotesk", data: hankenSemiBold, weight: 600 as const, style: "normal" as const },
  ];
}
