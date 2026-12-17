"use client";

import { usePathname } from "next/navigation";
import type { Tone } from "@/lib/theme";
import { Header } from "./Header";

type Props = {
  /** Pages whose header sits on a colour other than ground (content/header-tones.ts). */
  tones: Readonly<Record<string, Tone>>;
  /** Addresses that have a page. Anything else is the 404 page, where no nav item is current. */
  knownPaths: readonly string[];
};

/**
 * The header for the current page: marks where you are and takes the page's colour.
 * The colours come in as props from the root layout, so this browser code doesn't
 * carry every project's words just to know each one's colour.
 */
export function SiteHeader({ tones, knownPaths }: Props) {
  const path = usePathname();
  return <Header tone={tones[path] ?? "ground"} currentPath={knownPaths.includes(path) ? path : undefined} />;
}
