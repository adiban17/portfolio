import type { Stroke } from "./letter-net";

/**
 * The scribble on the 404 page's pad, in pad units (0 to 100): a loose,
 * looping line that isn't any letter. A test checks the network can't place it.
 */
export const SCRIBBLE: Stroke[] = [
  (() => {
    const points: Stroke = [];
    for (let i = 0; i <= 90; i++) {
      const t = i / 90;
      const a = t * Math.PI * 6.4;
      const x = 22 + t * 52 + Math.cos(a) * 15;
      const y = 50 + Math.sin(a) * 19 - t * 6;
      points.push([+x.toFixed(1), +y.toFixed(1)]);
    }
    return points;
  })(),
];
