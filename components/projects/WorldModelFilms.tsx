"use client";

// The world model's two films: what really happened, and what the model imagined.
// Each is a strip of 11 frames; both start stepping in the same render, once both
// have loaded, so they stay in step. With reduced motion both show the last frame.
// Neither loads until the films are nearly on screen.

import Image from "next/image";
import { useState } from "react";
import { MosaicCell } from "@/components/home/MosaicCell";
import { useNearView } from "@/components/NearView";

const FRAMES = 11;
const FRAME_SIZE = 120;

type Film = { src: string; alt: string; caption: string; area: string };

type Props = { films: readonly [Film, Film] };

export function WorldModelFilms({ films }: Props) {
  const [loaded, setLoaded] = useState<readonly boolean[]>([false, false]);
  const playing = loaded.every(Boolean);
  const [ref, near] = useNearView<HTMLDivElement>();

  return films.map((film, i) => (
    <MosaicCell key={film.src} area={film.area} shape="square" className="relative overflow-hidden">
      <div ref={i === 0 ? ref : undefined} className="aspect-square w-full overflow-hidden wide:origin-[8%_0] wide:scale-[1.2]">
        {near ? (
          <Image
            src={film.src}
            alt={film.alt}
            width={FRAME_SIZE * FRAMES}
            height={FRAME_SIZE}
            unoptimized
            loading="lazy"
            onLoad={() => setLoaded((l) => l.map((v, j) => v || j === i))}
            className={`block h-full w-[1100%] max-w-none [image-rendering:pixelated] motion-reduce:-translate-x-[calc(100%*10/11)] ${playing ? "animate-film" : ""}`}
          />
        ) : null}
      </div>
      <span className="absolute bottom-3.5 left-5 text-caption wide:top-caption wide:right-caption wide:bottom-auto wide:left-auto">
        {film.caption}
      </span>
    </MosaicCell>
  ));
}
