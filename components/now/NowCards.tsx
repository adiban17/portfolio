import type { CSSProperties } from "react";
import type { NowTone } from "@/content/now";
import { nowCardSpots, type CardSpot } from "@/lib/now-layout";

/** Full class names, so Tailwind finds them all. */
const tones: Record<NowTone, string> = {
  paper: "bg-paper text-ink",
  ink: "bg-ink text-paper on-dark",
  "now-slate": "bg-now-slate text-ink",
  green: "bg-green text-ink",
};

const sizes: Record<CardSpot["size"], string> = {
  wide: "flex-[3_1_520px]",
  narrow: "flex-[2_1_420px]",
  full: "flex-[1_1_100%]",
};

type Props = { label: string; items: readonly { tone: NowTone; title: string; text: string }[] };

/**
 * Things in progress, as tilted cards that straighten on hover or keyboard focus.
 * Between phone width and the width where two cards share a row, each card spans
 * the whole column, so the tilt is halved to keep neighbouring corners apart.
 */
export function NowCards({ label, items }: Props) {
  const shown = items.filter((c) => c.title.trim() !== "" && c.text.trim() !== "");
  const spots = nowCardSpots(shown.length);
  if (shown.length === 0) return null;
  return (
    <section
      aria-label={label}
      className="px-page [--tilt-scale:1] btn:[--tilt-scale:0.5] now-pair:[--tilt-scale:1]"
    >
      <div className="flex flex-wrap gap-now-gap">
        {shown.map((c, i) => (
          <article
            key={c.title}
            tabIndex={0}
            style={{ "--tilt": `${spots[i].angle}deg` } as CSSProperties}
            className={`flex min-h-[270px] min-w-0 ${sizes[spots[i].size]} flex-col justify-between gap-7 p-now-card ${tones[c.tone]} rotate-[calc(var(--tilt)*var(--tilt-scale))] transition-[rotate] duration-450 ease-straighten hover:rotate-0 focus-visible:rotate-0 motion-reduce:transition-none`}
          >
            <h2 className="m-0 text-now-card">{c.title}</h2>
            <p className="m-0 max-w-now-card-text text-now-card-text">{c.text}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
