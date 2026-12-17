// The ping pong table itself, drawn in the game's own units (lib/pong.ts) and stretched to fit.

import type { PointerEvent } from "react";
import { BALL_RADIUS, PADDLE, TABLE, type Game } from "@/lib/pong";
import type { Phase } from "./usePong";

type Props = {
  game: Game;
  phase: Phase;
  alt: string;
  steer: (e: PointerEvent<SVGSVGElement>) => void;
  grab: (e: PointerEvent<SVGSVGElement>) => void;
  className?: string;
};

export function PongTable({ game, phase, alt, steer, grab, className = "" }: Props) {
  const { x, y } = game.ball;
  return (
    <svg
      viewBox={`0 0 ${TABLE.width} ${TABLE.height}`}
      preserveAspectRatio="none"
      className={`block ${phase === "playing" ? "touch-none" : "touch-pan-y"} ${className}`.trim()}
      role="img"
      aria-label={alt}
      // Not a tab stop, but clicking or tapping the table focuses it, so the arrow keys keep steering.
      tabIndex={-1}
      onPointerMove={steer}
      onPointerDown={grab}
    >
      <rect x={0} y={0} width={TABLE.width} height={TABLE.height} className="fill-table-blue" />
      <path d={`M${TABLE.width / 2} 0V${TABLE.height}`} className="stroke-paper" strokeOpacity={0.5} strokeWidth={3} />
      <path d={`M0 ${TABLE.height / 2}H${TABLE.width}`} className="stroke-paper" strokeOpacity={0.25} strokeWidth={2} />
      <rect x={PADDLE.yourX} y={game.you} width={PADDLE.width} height={PADDLE.height} className="fill-paper" />
      <rect x={PADDLE.theirX} y={game.them} width={PADDLE.width} height={PADDLE.height} className="fill-green" />
      {/* A round dot that stays round however the table is stretched. */}
      <path
        d={`M${x.toFixed(1)} ${y.toFixed(1)}h.01`}
        className="stroke-paper"
        strokeWidth={BALL_RADIUS * 2}
        strokeLinecap="round"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );
}
