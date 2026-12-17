// Rebuilds the résumé preview on /resume from the PDF in public/.
//   npm run resume                    uses public/Aditya-Banerjee-Resume.pdf
//   npm run resume -- --pdf some.pdf  uses another file (a missing one gives "no PDF")
// Draws each page as a PNG in public/media/resume/ and writes content/resume-pdf.ts.
// With no PDF it removes the pictures and writes null, so the site shows the text version.
// Needs macOS: scripts/render-pdf.js draws the pages with the system's PDFKit, through osascript.
import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { basename, dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const FILE_NAME = "Aditya-Banerjee-Resume.pdf";
/** Twice the widest the preview is shown (940px), so it stays sharp on high-density screens. */
const PIXEL_WIDTH = 1880;

const flag = process.argv.indexOf("--pdf");
const pdf = flag > -1 ? resolve(process.argv[flag + 1] ?? "") : join(root, "public", FILE_NAME);
const outDir = join(root, "public", "media", "resume");
const manifest = join(root, "content", "resume-pdf.ts");

rmSync(outDir, { recursive: true, force: true });

const header = `// Written by \`npm run resume\` from the PDF in public/. Don't edit by hand: replace the PDF and run it again.
export type ResumePdf = {
  /** Where the PDF is served. */
  file: string;
  /** The file name shown above the preview. */
  name: string;
  pages: readonly { src: string; width: number; height: number }[];
};

export const resumePdf: ResumePdf | null = `;

if (!existsSync(pdf)) {
  writeFileSync(manifest, `${header}null;\n`);
  console.log(`No PDF at ${pdf}. The site will show the text version everywhere.`);
  process.exit(0);
}

if (flag > -1 && !pdf.startsWith(join(root, "public") + "/")) {
  console.error("The PDF has to be inside public/ so the site can serve it.");
  process.exit(1);
}

mkdirSync(outDir, { recursive: true });
const hash = createHash("sha256").update(readFileSync(pdf)).digest("hex").slice(0, 8);
const json = execFileSync("osascript", ["-l", "JavaScript", join(root, "scripts", "render-pdf.js"), pdf, outDir, `page-${hash}`, String(PIXEL_WIDTH)], {
  encoding: "utf8",
});
const pages = JSON.parse(json.trim().split("\n").pop()).map((p) => ({
  src: `/media/resume/${p.file}`,
  width: p.width,
  height: p.height,
}));
const served = "/" + pdf.slice(join(root, "public").length + 1).split("\\").join("/");
const data = { file: served, name: basename(pdf), pages };
writeFileSync(manifest, `${header}${JSON.stringify(data, null, 2)};\n`);
console.log(`Drew ${pages.length} page${pages.length === 1 ? "" : "s"} of ${basename(pdf)} into public/media/resume/.`);
