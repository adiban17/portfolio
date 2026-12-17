"use client";

import { buttonClasses } from "@/components/Button";
import { MotionProvider, useMotionState } from "@/components/motion/Motion";
import { RobotClip } from "./RobotClip";

// The two robots' piece, as in design/source/project-two-robots.html: both clips
// side by side with their captions, then the line saying they were picked by hand.
// One button pauses and plays both. With reduced motion they start paused, on their stills.

type Clip = { name: string; note: string; clip: string; still: string; alt: string };

type Props = {
  label: string;
  clips: readonly [Clip, Clip];
  caption: string;
  play: string;
  pause: string;
};

export function RobotClips({ label, clips, caption, play, pause }: Props) {
  const motion = useMotionState();

  return (
    <section aria-label={label}>
      <MotionProvider value={motion}>
        <div className="flex flex-wrap gap-x-2.5 gap-y-7">
          {clips.map((c) => (
            <figure key={c.clip} className="m-0 min-w-0 flex-[1_1_320px]">
              <div className="aspect-clip w-full overflow-hidden">
                <RobotClip clip={c.clip} still={c.still} alt={c.alt} />
              </div>
              <figcaption className="pt-4.5">
                <span className="block font-serif text-clip-title">{c.name}</span>
                <span className="mt-1 block text-on-ink">{c.note}</span>
              </figcaption>
            </figure>
          ))}
        </div>
      </MotionProvider>
      <button type="button" onClick={motion.toggle} className={`mt-6.5 min-w-27 ${buttonClasses("on-dark")}`}>
        {motion.paused ? play : pause}
      </button>
      <p className="m-0 mt-6.5 max-w-clip-note text-on-ink">{caption}</p>
    </section>
  );
}
