import { ImageResponse } from "next/og";
import { previews } from "@/content/previews";
import { profile } from "@/content/profile";
import { layoutWord, LETTER_FILL_RULE } from "@/lib/block-letters";
import { projectsWithPages } from "@/lib/content";
import { OG_SIZE, projectLayout, toneColours } from "@/lib/og";
import { ogFonts } from "@/lib/og-fonts";

export const contentType = "image/png";

type Params = { slug: string } | Promise<{ slug: string }>;

const find = (slug: string) => projectsWithPages().find((p) => p.slug === slug);

export function generateStaticParams() {
  return projectsWithPages().map((p) => ({ slug: p.slug }));
}

/** One preview per project page, so the alt text can name the project. */
export async function generateImageMetadata({ params }: { params: Params }) {
  const project = find((await params).slug);
  return [
    {
      id: "preview",
      size: OG_SIZE,
      contentType,
      alt: project ? previews.projectAlt.replace("{title}", project.title) : profile.name,
    },
  ];
}

const A = layoutWord("A");

/** A project's link preview: its colour, my name at the top and its title. */
export default async function Image({ params }: { params: Params }) {
  const project = find((await params).slug);
  if (!project) return new Response(null, { status: 404 });
  const { background, text } = toneColours(project.colour ?? "ground");
  const { name, title } = projectLayout();
  return new ImageResponse(
    (
      <div style={{ display: "flex", width: "100%", height: "100%", position: "relative", background, color: text }}>
        <div
          style={{
            position: "absolute",
            left: name.x,
            top: name.y,
            height: name.height,
            display: "flex",
            alignItems: "center",
            gap: 16,
            fontFamily: "Hanken Grotesk",
            fontWeight: 600,
            fontSize: name.size,
          }}
        >
          <svg width={name.logo} height={name.logo} viewBox={`0 0 ${A.width} ${A.height}`}>
            <path d={A.glyphs[0].path} fill={text} fillRule={LETTER_FILL_RULE} />
          </svg>
          {profile.name}
        </div>
        <div
          style={{
            position: "absolute",
            left: title.x,
            top: title.y,
            width: title.width,
            height: title.height,
            display: "flex",
            alignItems: "flex-end",
            fontFamily: "Newsreader",
            fontSize: title.size,
            lineHeight: title.lineHeight,
            letterSpacing: "-0.025em",
          }}
        >
          <div style={{ display: "flex", textWrap: "balance" }}>{project.title}</div>
        </div>
      </div>
    ),
    { ...OG_SIZE, fonts: await ogFonts() },
  );
}
