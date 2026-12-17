"use client";

import { getImageProps } from "next/image";
import { useMotion } from "@/components/motion/Motion";
import { NearView } from "@/components/NearView";
import { REDUCED_MOTION } from "@/lib/reduced-motion";

const SIZE = 256;

type Props = {
  clip: string;
  still: string;
  alt: string;
  className?: string;
};

/**
 * A looping robot clip, paused by the nearest MotionProvider's button. Until someone presses
 * it, reduced motion makes the browser pick the still picture instead, and only download the
 * one it shows. Once they have, their choice decides. Nothing loads until it's nearly on screen.
 */
export function RobotClip({ clip, still, alt, className = "" }: Props) {
  const { paused, chosen } = useMotion();
  const { props } = getImageProps({ src: clip, alt, width: SIZE, height: SIZE, unoptimized: true, loading: "lazy" });
  const { props: stillProps } = getImageProps({ src: still, alt, width: SIZE, height: SIZE, unoptimized: true });
  const img = `block size-full object-cover [image-rendering:pixelated] ${className}`.trim();
  return (
    <NearView className="size-full">
      <picture className="block size-full">
        {chosen ? null : <source media={REDUCED_MOTION} srcSet={stillProps.src} />}
        {/* Once chosen, a still or a clip: swapping the picture is the only way to stop a GIF. */}
        <img {...(chosen && paused ? stillProps : props)} alt={alt} className={img} />
      </picture>
    </NearView>
  );
}
