"use client";

// Ping pong at the top of its project page: the table across the page, then the button, the score
// and how to steer, as in design/source/project-ping-pong.html. The game itself is in usePong.

import { useRef } from "react";
import { buttonClasses } from "@/components/Button";
import { PongTable } from "./PongTable";
import { usePong, type PongWords } from "./usePong";
import { usePongAgent } from "./usePongAgent";

type Props = {
  label: string;
  words: PongWords;
  /** How to steer, shown under the table. */
  hint: string;
};

export function PongPlay({ label, words, hint }: Props) {
  const tableRef = useRef<HTMLDivElement>(null);
  const { agent, status, retry } = usePongAgent(tableRef);
  const { game, phase, steer, grab, button, buttonRef, score } = usePong({ tableRef, agent, status, retry, words });

  return (
    <section aria-label={label}>
      <div ref={tableRef} className="h-pong-page">
        <PongTable game={game} phase={phase} alt={words.tableAlt} steer={steer} grab={grab} className="h-full w-full" />
      </div>
      <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3">
        <button
          ref={buttonRef}
          type="button"
          onClick={button.onClick}
          disabled={button.disabled}
          className={`${buttonClasses("on-dark")} disabled:cursor-default disabled:opacity-60 disabled:hover:bg-paper`}
        >
          {button.label}
        </button>
        {/* Always there, empty between games, as in the design: the gap either side stays the same. */}
        <span aria-live="polite" className="text-lead">
          {score}
        </span>
        <span className="text-on-blue">{hint}</span>
      </div>
    </section>
  );
}
