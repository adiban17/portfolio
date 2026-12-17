"use client";

// The filter on /projects. Each pill is a real link to /projects?type=…, so it
// can be shared, opened in a new tab and works without JavaScript. With JavaScript
// a plain click swaps the view at once with history.pushState, which Next.js
// feeds back into useSearchParams, so Back and Forward work too.

import { useSearchParams } from "next/navigation";
import { useState, type MouseEvent, type ReactNode } from "react";
import { filterAll } from "@/content/filter";
import type { CategoryId } from "@/content/projects";
import { chosenFilter, filterHref, type Filter } from "@/lib/filter";
import { BlockShape } from "./BlockShape";

export type FilterSection = {
  id: CategoryId;
  name: string;
  count: number;
  node: ReactNode;
};

type ViewProps = {
  active: Filter;
  sections: readonly FilterSection[];
  onChoose?: (e: MouseEvent<HTMLAnchorElement>, href: string) => void;
};

const pill =
  "inline-flex min-h-12 items-center gap-2.5 rounded-full px-pill-x font-sans text-nav leading-none font-medium no-underline";
const pillOn = "bg-blue text-paper hover:bg-blue-dark hover:text-paper";
const pillOff = "bg-paper text-ink hover:text-blue";

/** The pills and every category, with the ones not chosen hidden. */
export function FilterView({ active, sections, onChoose }: ViewProps) {
  const pills: { id: Filter; label: string }[] = [
    { id: "all", label: filterAll.label },
    ...sections.map((s) => ({ id: s.id, label: s.name })),
  ];
  return (
    <>
      <nav aria-label={filterAll.groupLabel} className="px-page pb-projects-title-bottom">
        <ul className="m-0 mt-filters-top flex list-none flex-wrap gap-card-gap p-0">
          {pills.map((p) => {
            const on = p.id === active;
            const href = filterHref(p.id);
            return (
              <li key={p.id}>
                <a
                  href={href}
                  aria-current={on ? "true" : undefined}
                  className={`${pill} ${on ? pillOn : pillOff}`}
                  onClick={onChoose ? (e) => onChoose(e, href) : undefined}
                >
                  {p.id === "all" ? null : <BlockShape category={p.id} unit={9} />}
                  {p.label}
                </a>
              </li>
            );
          })}
        </ul>
      </nav>
      {sections.map((s) => (
        <div key={s.id} hidden={active !== "all" && active !== s.id}>
          {s.node}
        </div>
      ))}
    </>
  );
}

/** What the filter now shows, naming the category so each change reads differently. */
const showing = (count: number, category?: string) => {
  const words = category
    ? count === 1
      ? filterAll.showingInOne
      : filterAll.showingIn
    : count === 1
      ? filterAll.showingOne
      : filterAll.showing;
  return words.replace("{count}", String(count)).replace("{category}", category ?? "");
};

/** The filter, following ?type= in the address, and telling screen readers what changed. */
export function LiveFilter({ sections }: { sections: readonly FilterSection[] }) {
  const type = useSearchParams().get("type");
  const active = chosenFilter(type, sections.map((s) => s.id));
  const known = sections.find((s) => s.id === active);

  // Announce only after the filter changes, not when the page first loads.
  const [shown, setShown] = useState(active);
  const [message, setMessage] = useState("");
  if (shown !== active) {
    setShown(active);
    const count = known ? known.count : sections.reduce((n, s) => n + s.count, 0);
    setMessage(showing(count, known?.name));
  }

  function choose(e: MouseEvent<HTMLAnchorElement>, href: string) {
    // Let the browser handle new tabs and windows.
    if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    if (`${window.location.pathname}${window.location.search}` !== href) window.history.pushState(null, "", href);
  }

  return (
    <>
      <FilterView active={active} sections={sections} onChoose={choose} />
      <p role="status" className="sr-only">
        {message}
      </p>
    </>
  );
}
