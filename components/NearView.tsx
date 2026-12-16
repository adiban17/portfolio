"use client";

// Holds back heavy media (films, clips) until it's about to scroll into view.
// The browser's own loading="lazy" starts far too early on long pages (1,250 to
// 2,500px ahead), so it fetched every clip while someone was still at the hero.

import { useEffect, useRef, useState, type ReactNode, type RefObject } from "react";

/** How far ahead of the screen media starts loading. */
const AHEAD = "400px 0px";

/** True once the element has come within AHEAD of the screen. Stays true. */
export function useNearView<T extends Element>(): [RefObject<T | null>, boolean] {
  const ref = useRef<T>(null);
  const [near, setNear] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || near) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) setNear(true);
      },
      { rootMargin: AHEAD },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [near]);
  return [ref, near];
}

type Props = { children: ReactNode; className?: string };

/** Renders its children once they're nearly on screen; until then, an empty box of the same size. */
export function NearView({ children, className = "" }: Props) {
  const [ref, near] = useNearView<HTMLDivElement>();
  return (
    <div ref={ref} className={className}>
      {near ? children : <noscript>{children}</noscript>}
    </div>
  );
}
