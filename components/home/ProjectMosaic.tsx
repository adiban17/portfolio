import type { CSSProperties } from "react";
import { Button } from "@/components/Button";
import { ExpandIcon } from "@/components/ExpandIcon";
import { PongGame, type PongWords } from "@/components/projects/PongGame";
import { RobotClip } from "@/components/projects/RobotClip";
import { WorldModelFilms } from "@/components/projects/WorldModelFilms";
import { home } from "@/content/home";
import { pongPractice, projects, type Project } from "@/content/projects";
import { MOSAIC_ASPECT, MOSAIC_MIN_HEIGHT } from "@/lib/mosaic";
import { CardTitle, MosaicCard } from "./MosaicCard";
import { MosaicCell, textCell } from "./MosaicCell";
import { QuorumDocuments, QuorumScore } from "./QuorumDrawing";

// Every field read here is listed in homeCardFields (lib/content.ts), and a test
// fails if any is missing, so these lookups can't come back empty on the site.
const project = (slug: string): Project => projects.find((p) => p.slug === slug)!;
const word = (p: Project, key: string) => String(p.demo?.[key] ?? "");
const words = (p: Project, key: string) => (p.demo?.[key] ?? []) as readonly string[];

/** The expand icon, in the bottom-right corner of the cell it sits in. */
const corner = "absolute right-card-icon bottom-card-icon";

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
        <QuorumDocuments labels={words(p, "homeDocuments")} alt={word(p, "homePacketAlt")} />
      </MosaicCell>
      <MosaicCell area="2 / 2 / 3 / 3" shape="full" className={`${textCell} relative justify-center gap-3.5`}>
        <QuorumScore right={score.right} blank={score.blank} alt={word(p, "scoreAlt")} />
        <p className="m-0 pr-15 text-card-note">{word(p, "homeScore")}</p>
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
          { src: word(p, "realStrip"), alt: word(p, "homeRealAlt"), caption: word(p, "real"), area: "2 / 1 / 3 / 2" },
          { src: word(p, "imaginedStrip"), alt: word(p, "homeImaginedAlt"), caption: word(p, "homeImagined"), area: "2 / 2 / 3 / 3" },
        ]}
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
  return (
    <MosaicCard id="two-robots" tone="ink">
      <MosaicCell area="1 / 2 / 2 / 3" shape="full" className={textCell}>
        <CardTitle slug={p.slug} size="text-card-lg">
          {p.title}
        </CardTitle>
      </MosaicCell>
      <MosaicCell area="2 / 2 / 3 / 3" shape="square" className="overflow-hidden bg-paper">
        <RobotClip clip={word(p, "pusherClip")} still={word(p, "pusherStill")} alt={word(p, "homePusherAlt")} />
      </MosaicCell>
      <MosaicCell area="2 / 1 / 3 / 2" shape="square" className="overflow-hidden">
        <RobotClip clip={word(p, "armClip")} still={word(p, "armStill")} alt={word(p, "homeArmAlt")} />
      </MosaicCell>
      <MosaicCell area="3 / 2 / 4 / 3" shape="full" className={`${textCell} relative justify-end`}>
        <p className="m-0 pr-icon-room text-on-ink">{p.home?.summary}</p>
        <ExpandIcon tone="paper" className={corner} />
      </MosaicCell>
    </MosaicCard>
  );
}

function PingPongCard() {
  const p = project("ping-pong");
  const pongWords: PongWords = {
    play: word(p, "play"),
    stop: word(p, "stop"),
    again: word(p, "again"),
    you: word(p, "you"),
    agent: word(p, "agent"),
    won: word(p, "won"),
    lost: word(p, "lost"),
    to: word(p, "to"),
    tableAlt: word(p, "tableAlt"),
  };
  return (
    <MosaicCard id="ping-pong" tone="blue">
      <PongGame
        title={
          <CardTitle slug={p.slug} size="text-card">
            {p.title}
          </CardTitle>
        }
        icon={<ExpandIcon tone="paper" className={corner} />}
        words={pongWords}
        note={pongPractice.show ? pongPractice.note : undefined}
        areas={{ top: "1 / 2 / 2 / 3", table: "2 / 1 / 3 / 4" }}
      />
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
