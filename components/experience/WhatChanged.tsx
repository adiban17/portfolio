import { barWidth } from "@/lib/project-page";

type Result = {
  lead?: string;
  value: string;
  line: string;
  /** Labels for a before-and-after pair of bars, when the value is a percentage cut. */
  bars?: { before: string; after: string };
};

type Props = { heading: string; items: readonly Result[]; more?: string };

/**
 * The Marsh results: each number large, with one plain line. Number and line are one
 * sentence, so screen readers read them together. A cut is also drawn as two bars to
 * scale, before in slate and after in green; the bars only picture the sentence, so
 * they are hidden from screen readers.
 */
export function WhatChanged({ heading, items, more }: Props) {
  const shown = items.filter((r) => r.value.trim() !== "" && r.line.trim() !== "");
  if (shown.length === 0) return null;
  return (
    <section className="px-page pt-role-top">
      <h2 className="m-0 text-home-sub">{heading}</h2>
      <div className="mt-10 flex flex-wrap gap-x-role-gap gap-y-12">
        {shown.map((r) => {
          const cut = r.bars ? barWidth(r.value) : undefined;
          return (
            <div key={r.value} className="min-w-0 flex-[1_1_260px]">
              <p className="m-0 text-lead">
                {/* The lead-in sits in the space above its number, so all the large numbers stay level. */}
                <span className="relative block">
                  {r.lead ? <span className="absolute bottom-full left-0">{r.lead} </span> : null}
                  <strong className="font-serif text-section font-normal">{r.value}</strong>
                </span>{" "}
                <span className="mt-2 block">{r.line}</span>
              </p>
              {r.bars && cut !== undefined ? (
                <div aria-hidden="true" className="mt-5 flex flex-col gap-2 text-small">
                  <div className="flex items-center gap-3">
                    <span className="w-14 shrink-0">{r.bars.before}</span>
                    <div className="h-7.5 flex-1 bg-slate" />
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="w-14 shrink-0">{r.bars.after}</span>
                    <div className="h-7.5 flex-1">
                      <div className="h-full bg-green" style={{ width: `${100 - cut}%` }} />
                    </div>
                  </div>
                </div>
              ) : null}
            </div>
          );
        })}
      </div>
      {more?.trim() ? <p className="m-0 mt-10 max-w-privacy text-muted">{more}</p> : null}
    </section>
  );
}
