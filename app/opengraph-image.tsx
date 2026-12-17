import { ImageResponse } from "next/og";
import { previews } from "@/content/previews";
import { profile } from "@/content/profile";
import { LETTER_FILL_RULE } from "@/lib/block-letters";
import { homeLayout, OG_SIZE, themeColour } from "@/lib/og";
import { ogFonts } from "@/lib/og-fonts";

export const alt = previews.homeAlt;
export const size = OG_SIZE;
export const contentType = "image/png";

/** The main link preview, used by every page without its own. */
export default async function Image() {
  const { word, green, letters, headline } = homeLayout();
  const ink = themeColour("ink");
  return new ImageResponse(
    (
      <div style={{ display: "flex", width: "100%", height: "100%", position: "relative", background: themeColour("ground") }}>
        <svg
          width={letters.width}
          height={letters.height}
          viewBox={`0 0 ${word.width} ${word.height}`}
          style={{ position: "absolute", left: letters.x, top: letters.y }}
        >
          {word.glyphs.map((g, i) => (
            <path
              key={i}
              d={g.path}
              transform={`translate(${g.x} 0)`}
              fill={green[i] ? themeColour("green") : ink}
              fillRule={LETTER_FILL_RULE}
            />
          ))}
        </svg>
        <div
          style={{
            position: "absolute",
            left: headline.x,
            top: headline.y,
            width: headline.width,
            display: "flex",
            fontFamily: "Newsreader",
            fontSize: headline.size,
            lineHeight: headline.lineHeight,
            letterSpacing: "-0.02em",
            color: ink,
          }}
        >
          {profile.headline}
        </div>
      </div>
    ),
    { ...OG_SIZE, fonts: await ogFonts() },
  );
}
