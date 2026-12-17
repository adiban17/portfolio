import type { CSSProperties } from "react";
import { Button } from "@/components/Button";
import { ExpandIcon } from "@/components/ExpandIcon";
import { MotionProvider, PauseButton } from "@/components/motion/Motion";
import { PongGame, type PongWords } from "@/components/projects/PongGame";
import { RobotClip } from "@/components/projects/RobotClip";
import { WorldModelFilms } from "@/components/projects/WorldModelFilms";
import { home } from "@/content/home";
import { projects, type Project } from "@/content/projects";
import { demoWord, demoWords } from "@/lib/content";
import { MOSAIC_ASPECT, MOSAIC_MIN_HEIGHT } from "@/lib/mosaic";
import { PONG_WORDS, pongReady } from "@/lib/project-page";
import { CardTitle, MosaicCard } from "./MosaicCard";
import { MosaicCell, textCell } from "./MosaicCell";
import { QuorumDocuments, QuorumScore } from "./QuorumDrawing";

// Every field read here is listed in homeCardFields (lib/content.ts), and a test
// fails if any is missing, so these lookups can't come back empty on the site.
const project = (slug: string): Project => projects.find((p) => p.slug === slug)!;

/** The expand icon, in the bottom-right corner of the cell it sits in. */
const corner = "absolute right-card-icon bottom-card-icon";
/** The pause button, in the bottom-left corner of the moving picture. */
const pauseCorner = "absolute left-card-icon bottom-card-icon";

function QuorumCard() {
  const p = project("quorum");
  const score = p.home!.score!;
  return (
    <MosaicCard id="quorum" tone="green">
      <MosaicCell area="1 / 1 / 2 / 3" shape="full" className={`${textCell} justify-between gap-4`}>
        <CardTitle slug={p.slug} size="text-card-md">
          {p.title}
        </CardTitle>
        <p className="m-0 max-w-card-text">{p.home?.summary}</p>
      </MosaicCell>
      <MosaicCell area="1 / 3 / 2 / 4" shape="full" className={`${textCell} justify-center`}>
        <QuorumDocuments labels={demoWords(p, "homeDocuments")} alt={demoWord(p, "homePacketAlt")} />
      </MosaicCell>
      <MosaicCell area="2 / 2 / 3 / 3" shape="full" className={`${textCell} relative justify-center gap-3.5`}>
        <QuorumScore right={score.right} blank={score.blank} alt={demoWord(p, "scoreAlt")} />
        <p className="m-0 pr-15 text-card-note">{demoWord(p, "homeScore")}</p>
        <ExpandIcon className={corner} />
      </MosaicCell>
    </MosaicCard>
  );
}

function WorldModelCard() {
  const p = project("world-model");
  return (
    <MosaicCard id="world-model" tone="paper">
      <MosaicCell area="1 / 1 / 2 / 2" shape="full" className={textCell}>
        <CardTitle slug={p.slug} size="text-card">
          {p.title}
        </CardTitle>
      </MosaicCell>
      <WorldModelFilms
        films={[
          { src: demoWord(p, "realStrip"), alt: demoWord(p, "homeRealAlt"), caption: demoWord(p, "real"), area: "2 / 1 / 3 / 2" },
          { src: demoWord(p, "imaginedStrip"), alt: demoWord(p, "homeImaginedAlt"), caption: demoWord(p, "homeImagined"), area: "2 / 2 / 3 / 3" },
        ]}
        pauseLabel={demoWord(p, "pauseFilms")}
        playLabel={demoWord(p, "playFilms")}
      />
      <MosaicCell area="3 / 1 / 4 / 2" shape="full" className={`${textCell} relative justify-end`}>
        <p className="m-0 pr-icon-room text-muted">{p.home?.summary}</p>
        <ExpandIcon className={corner} />
      </MosaicCell>
    </MosaicCard>
  );
}

function TwoRobotsCard() {
  const p = project("two-robots");
  const pause = { pauseLabel: demoWord(p, "pauseClips"), playLabel: demoWord(p, "playClips") };
  // The pusher comes first on phones and the arm on the left in the wide layout, so each
  // carries the button for the layout where it's on the left, and hides it in the other.
  return (
    <MosaicCard id="two-robots" tone="ink">
      <MotionProvider>
        <MosaicCell area="1 / 2 / 2 / 3" shape="full" className={textCell}>
          <CardTitle slug={p.slug} size="text-card-lg">
            {p.title}
          </CardTitle>
        </MosaicCell>
        <MosaicCell area="2 / 2 / 3 / 3" shape="square" className="relative overflow-hidden bg-paper">
          <RobotClip clip={demoWord(p, "pusherClip")} still={demoWord(p, "pusherStill")} alt={demoWord(p, "homePusherAlt")} />
          <div className="wide:hidden">
            <PauseButton {...pause} className={pauseCorner} />
          </div>
        </MosaicCell>
        <MosaicCell area="2 / 1 / 3 / 2" shape="square" className="relative overflow-hidden">
          <RobotClip clip={demoWord(p, "armClip")} still={demoWord(p, "armStill")} alt={demoWord(p, "homeArmAlt")} />
          <div className="hidden wide:block">
            <PauseButton {...pause} className={pauseCorner} />
          </div>
        </MosaicCell>
        <MosaicCell area="3 / 2 / 4 / 3" shape="full" className={`${textCell} relative justify-end`}>
          <p className="m-0 pr-icon-room text-on-ink">{p.home?.summary}</p>
          <ExpandIcon tone="paper" className={corner} />
        </MosaicCell>
      </MotionProvider>
    </MosaicCard>
  );
}

function PingPongCard() {
  const p = project("ping-pong");
  const title = (
    <CardTitle slug={p.slug} size="text-card">
      {p.title}
    </CardTitle>
  );
  const icon = <ExpandIcon tone="paper" className={corner} />;
  return (
    <MosaicCard id="ping-pong" tone="blue">
      {pongReady(p) ? (
        <PongGame
          title={title}
          icon={icon}
          words={Object.fromEntries(PONG_WORDS.map((k) => [k, demoWord(p, k)])) as PongWords}
          areas={{ top: "1 / 2 / 2 / 3", table: "2 / 1 / 3 / 4" }}
        />
      ) : (
        // Without all its words the game is hidden; the card still opens the project.
        <MosaicCell area="1 / 2 / 2 / 3" shape="full" className={`${textCell} relative`}>
          {title}
          {icon}
        </MosaicCell>
      )}
    </MosaicCard>
  );
}

/** "AI that reads, moves, plays and imagines": the four project cards under the hero. */
export function ProjectMosaic() {
  const mosaic = { "--mosaic-aspect": MOSAIC_ASPECT, "--mosaic-min": `${MOSAIC_MIN_HEIGHT}px` } as CSSProperties;
  return (
    <section aria-label={home.projects.label} className="px-page pt-mosaic-top">
      <div className="mb-heading-gap flex flex-wrap items-end justify-between gap-x-10 gap-y-5">
        <h2 className="m-0 max-w-section-heading text-section">{home.projects.heading}</h2>
        <Button href={home.projects.button.href} variant="outline">
          {home.projects.button.label}
        </Button>
      </div>
      <div
        className="relative flex flex-col gap-card-gap wide:block wide:aspect-[var(--mosaic-aspect)] wide:min-h-[var(--mosaic-min)] wide:w-full"
        style={mosaic}
      >
        <QuorumCard />
        <WorldModelCard />
        <TwoRobotsCard />
        <PingPongCard />
      </div>
    </section>
  );
}
