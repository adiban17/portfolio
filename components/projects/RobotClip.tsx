import { getImageProps } from "next/image";
import { NearView } from "@/components/NearView";

const SIZE = 256;

type Props = {
  clip: string;
  still: string;
  alt: string;
  /** Play the clip even with reduced motion, because the visitor asked for it. */
  play?: boolean;
  className?: string;
};

/**
 * A looping robot clip. With reduced motion the browser picks the still picture
 * instead, and only downloads the one it shows, unless `play` is set. Nothing loads
 * until it's nearly on screen.
 */
export function RobotClip({ clip, still, alt, play = false, className = "" }: Props) {
  const { props } = getImageProps({ src: clip, alt, width: SIZE, height: SIZE, unoptimized: true, loading: "lazy" });
  const { props: stillProps } = getImageProps({ src: still, alt, width: SIZE, height: SIZE, unoptimized: true });
  return (
    <NearView className="size-full">
      <picture className="block size-full">
        {play ? null : <source media="(prefers-reduced-motion: reduce)" srcSet={stillProps.src} />}
        <img {...props} alt={alt} className={`block size-full object-cover [image-rendering:pixelated] ${className}`.trim()} />
      </picture>
    </NearView>
  );
}
