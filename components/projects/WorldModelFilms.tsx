"use client";

// The world model's two films: what really happened, and what the model imagined.
// Each is a strip of 11 frames; both start stepping in the same render, once both
// have loaded, so they stay in step. One round button pauses both where they are.
// With reduced motion both start paused on the last frame, until someone presses Play.
// Neither loads until the films are nearly on screen.

import Image from "next/image";
import { useState } from "react";
import { MosaicCell } from "@/components/home/MosaicCell";
import { PauseButton, useMotionState } from "@/components/motion/Motion";
import { useNearView } from "@/components/NearView";

const FRAMES = 11;
const FRAME_SIZE = 120;

type Film = { src: string; alt: string; caption: string; area: string };

type Props = { films: readonly [Film, Film]; pauseLabel: string; playLabel: string };

export function WorldModelFilms({ films, pauseLabel, playLabel }: Props) {
  const [loaded, setLoaded] = useState<readonly boolean[]>([false, false]);
  const ready = loaded.every(Boolean);
  const [ref, near] = useNearView<HTMLDivElement>();
  const motion = useMotionState();

  // Until the button is pressed, CSS decides: stepping, or the last frame with reduced motion.
  // After that, the films step or hold where they are, and data-play lets them move even with
  // reduced motion (app/globals.css), because the visitor asked for it.
  const film = !ready
    ? ""
    : motion.chosen
      ? `animate-film ${motion.paused ? "[animation-play-state:paused]" : ""}`
      : "animate-film motion-reduce:-translate-x-[calc(100%*10/11)]";

  return films.map((f, i) => (
    <MosaicCell key={f.src} area={f.area} shape="square" className="relative overflow-hidden">
      <div ref={i === 0 ? ref : undefined} className="aspect-square w-full overflow-hidden wide:origin-[8%_0] wide:scale-[1.2]">
        {near ? (
          <Image
            src={f.src}
            alt={f.alt}
            width={FRAME_SIZE * FRAMES}
            height={FRAME_SIZE}
            unoptimized
            loading="lazy"
            onLoad={() => setLoaded((l) => l.map((v, j) => v || j === i))}
            data-play={motion.chosen ? "" : undefined}
            className={`block h-full w-[1100%] max-w-none [image-rendering:pixelated] ${ready ? film : "motion-reduce:-translate-x-[calc(100%*10/11)]"}`}
          />
        ) : null}
      </div>
      {/* Top-left on phones, where the pause button leaves room; top-right in the wide layout. */}
      <span className="absolute top-3.5 left-5 text-caption wide:top-caption wide:right-caption wide:left-auto">
        {f.caption}
      </span>
      {i === 0 ? (
        <PauseButton motion={motion} pauseLabel={pauseLabel} playLabel={playLabel} className="absolute bottom-card-icon left-card-icon" />
      ) : null}
    </MosaicCell>
  ));
}
