// The picture at the top of each card on /projects, as in design/source/projects.html.
// All still, apart from the robot clips, which have a pause button and start paused with reduced motion.

import Image from "next/image";
import type { ReactNode } from "react";
import { QuorumDocuments } from "@/components/home/QuorumDrawing";
import { MotionProvider, PauseButton } from "@/components/motion/Motion";
import type { Project } from "@/content/projects";
import { demoWord, demoWords } from "@/lib/content";
import { gridShade, shadeColour } from "@/lib/grid";
import { RobotClip } from "./RobotClip";


const FRAMES = 11;
const FRAME_SIZE = 120;

/** Both world model films as full 11-frame strips: what happened, and what it imagined. */
function FilmStrips({ p }: { p: Project }) {
  const films = [
    { src: demoWord(p, "realStrip"), alt: demoWord(p, "cardRealAlt"), caption: demoWord(p, "real") },
    { src: demoWord(p, "imaginedStrip"), alt: demoWord(p, "cardImaginedAlt"), caption: demoWord(p, "imagined") },
  ];
  return (
    <div className="flex flex-col gap-1.5 px-project-card pt-project-card">
      {films.map((f, i) => (
        <div key={f.src} className="flex flex-col gap-1.5">
          <span className={`text-small ${i > 0 ? "mt-1.5" : ""}`}>{f.caption}</span>
          <Image
            src={f.src}
            alt={f.alt}
            width={FRAME_SIZE * FRAMES}
            height={FRAME_SIZE}
            unoptimized
            className="block h-auto w-full [image-rendering:pixelated]"
          />
        </div>
      ))}
    </div>
  );
}

/** The arm and the pusher side by side, with one pause button for both in the arm's bottom-left corner. */
function RobotPair({ p }: { p: Project }) {
  const pause = demoWord(p, "pauseClips");
  const play = demoWord(p, "playClips");
  return (
    <MotionProvider>
      <div className="flex">
        <div className="relative aspect-[1.15] w-1/2 overflow-hidden">
          <RobotClip clip={demoWord(p, "armClip")} still={demoWord(p, "armStill")} alt={demoWord(p, "cardArmAlt")} />
          {pause && play ? (
            <PauseButton pauseLabel={pause} playLabel={play} className="absolute bottom-card-icon left-card-icon" />
          ) : null}
        </div>
        <div className="aspect-[1.15] w-1/2 overflow-hidden bg-paper">
          <RobotClip clip={demoWord(p, "pusherClip")} still={demoWord(p, "pusherStill")} alt={demoWord(p, "cardPusherAlt")} />
        </div>
      </div>
    </MotionProvider>
  );
}

/** A still drawing of the ping pong table mid-rally. */
function TableDrawing() {
  return (
    <svg viewBox="0 0 660 287" className="block h-auto w-full bg-table-blue" aria-hidden="true">
      <path d="M330 0V287" className="stroke-paper" strokeOpacity={0.5} strokeWidth={3} />
      <path d="M0 143H660" className="stroke-paper" strokeOpacity={0.25} strokeWidth={2} />
      <rect x={34} y={150} width={14} height={72} className="fill-paper" />
      <rect x={612} y={50} width={14} height={72} className="fill-green" />
      <path
        d="M60 186L360 24L566 92"
        fill="none"
        className="stroke-paper"
        strokeOpacity={0.45}
        strokeWidth={2}
        strokeDasharray="2 9"
        strokeLinecap="round"
      />
      <circle cx={566} cy={92} r={11} className="fill-paper" />
    </svg>
  );
}

const GRID = { columns: 48, rows: 10, n: 17 };

/**
 * The addition table, shaded by (row + column) mod 17. It is wider than it needs
 * to be and cropped from the left, so a full-width card never grows too tall.
 */
function ModGrid({ p }: { p: Project }) {
  // One path per shade (17 of them) rather than one square per cell, to keep the page small.
  const paths: string[] = Array.from({ length: GRID.n }, () => "");
  for (let col = 0; col < GRID.columns; col++) {
    for (let row = 0; row < GRID.rows; row++) {
      paths[(row + col) % GRID.n] += `M${col} ${row}h1.02v1.02h-1.02z`;
    }
  }
  return (
    <div className="aspect-[12/5] max-h-grid-card w-full overflow-hidden">
      <svg
        viewBox={`0 0 ${GRID.columns} ${GRID.rows}`}
        preserveAspectRatio="xMinYMin slice"
        shapeRendering="crispEdges"
        className="block size-full"
        role="img"
        aria-label={demoWord(p, "cardGridAlt")}
      >
        {paths.map((d, value) => (
          <path key={value} d={d} style={{ fill: shadeColour(gridShade(value, 0, GRID.n)) }} />
        ))}
      </svg>
    </div>
  );
}

/** Quorum's eleven page packet, cut into its five labelled documents. */
function FilingSplit({ p }: { p: Project }) {
  return (
    <div className="px-project-card pt-quorum-top pb-1.5">
      <QuorumDocuments labels={demoWords(p, "documents")} alt={demoWord(p, "packetAlt")} pages={[4, 1, 1, 2, 3]} />
    </div>
  );
}

// Kaze: requests on the left, resources on the right.
const REQUESTS = [16, 46, 76, 106, 136];
const RESOURCES = [30, 76, 122];
/** Which resource each link joins to which request: [request, resource]. */
const LINKS = [[0, 0], [1, 0], [1, 1], [2, 1], [3, 2], [4, 1], [4, 2]] as const;
const DOT = { x: 12, r: 9 };
const SQUARE = 26;

/**
 * A decorative drawing for Kaze: blue requests joined by slate lines to green resources.
 * It keeps a fixed height and pins the squares to the right edge with percentages,
 * so it keeps its shape on a phone instead of shrinking to a sliver.
 */
function KazeDrawing() {
  return (
    <div className="px-project-card pt-quorum-top">
      <svg className="block h-kaze-drawing w-full overflow-visible" aria-hidden="true">
        {/* Shifted left by half a square, so the lines end in the middle of each square. */}
        <g transform={`translate(${-SQUARE / 2} 0)`}>
          {LINKS.map(([r, s]) => (
            <line
              key={`${r}-${s}`}
              x1={DOT.x + SQUARE / 2}
              y1={REQUESTS[r]}
              x2="100%"
              y2={RESOURCES[s]}
              className="stroke-slate"
              strokeWidth={1.5}
            />
          ))}
        </g>
        {REQUESTS.map((y) => (
          <circle key={y} cx={DOT.x} cy={y} r={DOT.r} className="fill-blue" />
        ))}
        {RESOURCES.map((y) => (
          <rect
            key={y}
            x="100%"
            y={y - SQUARE / 2}
            width={SQUARE}
            height={SQUARE}
            transform={`translate(${-SQUARE} 0)`}
            className="fill-green"
          />
        ))}
      </svg>
    </div>
  );
}

const pictures: Record<string, (props: { p: Project }) => ReactNode> = {
  quorum: FilingSplit,
  "world-model": FilmStrips,
  "two-robots": RobotPair,
  "ping-pong": TableDrawing,
  grokking: ModGrid,
  kaze: KazeDrawing,
};

/** The project's picture, or nothing for a project that doesn't have one yet. */
export function CardPicture({ project }: { project: Project }) {
  const Picture = pictures[project.slug];
  return Picture ? <Picture p={project} /> : null;
}
