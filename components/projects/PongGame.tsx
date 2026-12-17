"use client";

// Ping pong, playable inside its home card against the trained agent. The game itself is in
// usePong; this file lays out the card's two cells: the top one (title, button, score) and the table.

import { useRef, type ReactNode } from "react";
import { MosaicCell, textCell } from "@/components/home/MosaicCell";
import { PongTable } from "./PongTable";
import { usePong, type PongWords } from "./usePong";
import { usePongAgent } from "./usePongAgent";

export type { PongWords } from "./usePong";

type Props = {
  title: ReactNode;
  icon: ReactNode;
  words: PongWords;
  areas: { top: string; table: string };
};

export function PongGame({ title, icon, words, areas }: Props) {
  const tableRef = useRef<HTMLDivElement>(null);
  const { agent, status, retry } = usePongAgent(tableRef);
  const { game, phase, steer, grab, button, buttonRef, score } = usePong({ tableRef, agent, status, retry, words });

  return (
    <>
      <MosaicCell area={areas.top} shape="full" className={`${textCell} @container relative justify-between gap-3.5`}>
        {title}
        {/* Beside the expand icon when there's room; above it when the cell is too narrow for both. */}
        {/* Only the button sits above the card link, so the space around it still opens the project. */}
        <div className="pointer-events-none relative z-2 flex flex-wrap items-center gap-x-4 gap-y-2.5 pr-14 @max-pong-controls:mb-14 @max-pong-controls:pr-0">
          <button
            ref={buttonRef}
            type="button"
            onClick={button.onClick}
            disabled={button.disabled}
            className="pointer-events-auto inline-flex min-h-12 cursor-pointer items-center justify-center rounded-full bg-paper px-6 font-sans text-small leading-none font-medium whitespace-nowrap text-ink transition-[color,background-color] hover:bg-on-blue disabled:cursor-default disabled:opacity-60 disabled:hover:bg-paper"
          >
            {button.label}
          </button>
          <span aria-live="polite" className="text-caption">
            {score}
          </span>
        </div>
        {icon}
      </MosaicCell>
      <MosaicCell area={areas.table} shape="full" className="relative z-2 flex min-h-table flex-col px-table-x py-table-y">
        <div ref={tableRef} className="flex min-h-table-court flex-1 flex-col">
          <PongTable game={game} phase={phase} alt={words.tableAlt} steer={steer} grab={grab} className="min-h-0 w-full flex-1" />
        </div>
      </MosaicCell>
    </>
  );
}
