"use client";

// Opening a card (design/SPEC.md). Lives in the main layout, so the layer it
// draws stays on screen while the page changes underneath. The rules are in
// lib/card-open.ts; this file measures the card, runs the clock and talks to
// the router.

import { usePathname, useRouter } from "next/navigation";
import { createContext, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { GIVE_UP_MS, IDLE, OPEN_MS, openShapes, openStep, type OpenEvent, type OpenState } from "@/lib/card-open";

type Layer = { left: string; top: string; width: string; height: string; colour: string; clip: string };

/** The colour a layer grows into: the card's `data-end-colour` when it has one, else its own. */
const endColour = (card: HTMLElement, start: string) => card.dataset.endColour || start;

type Opener = {
  /** Start loading a project page before it's opened. */
  prefetch: (href: string) => void;
  /** Called by a link about to navigate. Returns true when it has taken the navigation over. */
  navigate: (link: HTMLAnchorElement | null, href: string) => boolean;
};

const OpenerContext = createContext<Opener | null>(null);

/** The opener, or null outside the layout (where links just navigate). */
export const useCardOpener = () => useContext(OpenerContext);

/** The fallback timer gives the grow this much longer than OPEN_MS to report that it has finished. */
const GROWN_SLACK_MS = 150;

const stillMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Added to the new page's title for one fade-in (--animate-title-in in globals.css). */
const TITLE_FADE = "animate-title-in";

/** The title of the page showing now. Next keeps recent pages in the document, hidden, so skip those. */
function visibleTitle() {
  for (const el of document.querySelectorAll<HTMLElement>("[data-page-title]")) {
    if (el.getClientRects().length > 0) return el;
  }
  return null;
}

/** Moves keyboard focus to the new page's title, and fades it in when the page was opened from a card. */
function showTitle(fade: boolean) {
  const title = visibleTitle();
  if (!title) return;
  title.focus({ preventScroll: true });
  if (!fade || stillMotion()) return;
  title.classList.add(TITLE_FADE);
  // Leaving the page mid-fade cancels the animation instead of ending it; drop the class
  // either way, or the title would fade in again the next time the page is shown.
  const done = () => {
    title.classList.remove(TITLE_FADE);
    title.removeEventListener("animationend", done);
    title.removeEventListener("animationcancel", done);
  };
  title.addEventListener("animationend", done);
  title.addEventListener("animationcancel", done);
}

export function CardOpener({ children }: { children: ReactNode }) {
  const router = useRouter();
  const path = usePathname();
  const [layer, setLayer] = useState<Layer | null>(null);

  const pathRef = useRef(path);
  const state = useRef<OpenState>(IDLE);
  const timers = useRef<number[]>([]);
  const frames = useRef<number[]>([]);
  const prefetched = useRef(new Set<string>());
  /** A page opened without the layer (reduced motion) whose title still gets focus when it arrives. */
  const focusOn = useRef<string | null>(null);

  const opener = useMemo(() => {
    const later = (fn: () => void, ms: number) => timers.current.push(window.setTimeout(fn, ms));
    /** Runs `fn` once the browser has drawn the next frame. */
    const afterPaint = (fn: () => void) =>
      frames.current.push(requestAnimationFrame(() => frames.current.push(requestAnimationFrame(fn))));
    const stopClock = () => {
      timers.current.forEach(clearTimeout);
      frames.current.forEach(cancelAnimationFrame);
      timers.current = [];
      frames.current = [];
    };

    const dispatch = (event: OpenEvent) => {
      const before = state.current;
      const { state: next, effect } = openStep(before, event);
      state.current = next;
      switch (effect) {
        case "push":
          if (next.phase !== "waiting") return;
          router.push(next.href);
          later(() => dispatch({ type: "give-up" }), GIVE_UP_MS);
          return;
        case "arrive":
          stopClock();
          afterPaint(() => {
            showTitle(true);
            setLayer(null);
          });
          return;
        case "clear":
          stopClock();
          setLayer(null);
          return;
        case "load-normally":
          stopClock();
          setLayer(null);
          if (before.phase !== "idle") window.location.assign(before.href);
          return;
      }
    };

    const start = (card: HTMLElement, href: string) => {
      const box = card.getBoundingClientRect();
      const style = getComputedStyle(card);
      const { from, to } = openShapes(style.clipPath, card.dataset.end);
      stopClock();
      dispatch({ type: "start", href, from: pathRef.current });
      setLayer({
        left: `${box.left}px`,
        top: `${box.top}px`,
        width: `${box.width}px`,
        height: `${box.height}px`,
        colour: style.backgroundColor,
        clip: from,
      });
      // Draw it over the card first, then let it grow. The full size is in viewport
      // units, so it still fills the window if the window is resized. The page changes
      // when the grow has really finished (the layer's transitionend), with a timer in
      // case that event never comes.
      afterPaint(() => {
        // A card that isn't in its page's colour (a slate "Next project" band) turns into
        // it while growing, so the page underneath arrives in the same colour.
        setLayer((l) => l && { ...l, left: "0px", top: "0px", width: "100%", height: "100lvh", clip: to, colour: endColour(card, l.colour) });
        later(() => dispatch({ type: "grown" }), OPEN_MS + GROWN_SLACK_MS);
      });
    };

    const api: Opener & { dispatch: typeof dispatch; stopClock: typeof stopClock } = {
      prefetch(href) {
        if (prefetched.current.has(href)) return;
        prefetched.current.add(href);
        // Next lets a prefetched page go stale after a while; allow it to be fetched again then.
        router.prefetch(href, { kind: "full", onInvalidate: () => prefetched.current.delete(href) });
      },
      navigate(link, href) {
        // Already opening one: swallow the click rather than navigate twice.
        if (state.current.phase !== "idle") return true;
        focusOn.current = null;
        if (stillMotion()) {
          focusOn.current = href;
          return false;
        }
        const card = link?.closest<HTMLElement>("[data-opens]");
        if (!card) return false;
        start(card, href);
        return true;
      },
      dispatch,
      stopClock,
    };
    return api;
  }, [router]);

  // The page changed: the one being opened has arrived, or someone went elsewhere.
  useEffect(() => {
    pathRef.current = path;
    opener.dispatch({ type: "path", path });
    // The first page change after a reduced-motion card click is either that page
    // arriving or someone going elsewhere; either way the target is used up.
    const target = focusOn.current;
    focusOn.current = null;
    if (target === path) requestAnimationFrame(() => showTitle(false));
  }, [path, opener]);

  useEffect(() => {
    // Back or Forward halfway through: stop, and leave the browser to it.
    const onHistory = () => opener.dispatch({ type: "history" });
    // A page restored from the browser's own cache (after opening a link normally) must not keep the layer.
    const onShow = (e: PageTransitionEvent) => {
      if (!e.persisted) return;
      state.current = IDLE;
      opener.stopClock();
      setLayer(null);
    };
    window.addEventListener("popstate", onHistory);
    window.addEventListener("pageshow", onShow);
    return () => {
      window.removeEventListener("popstate", onHistory);
      window.removeEventListener("pageshow", onShow);
      opener.stopClock();
    };
  }, [opener]);

  return (
    <OpenerContext.Provider value={opener}>
      {children}
      {layer ? (
        <div
          aria-hidden="true"
          onTransitionEnd={(e) => {
            if (e.target === e.currentTarget) opener.dispatch({ type: "grown" });
          }}
          className="fixed z-50 transition-[left,top,width,height,clip-path,background-color] ease-open motion-reduce:transition-none"
          style={{
            left: layer.left,
            top: layer.top,
            width: layer.width,
            height: layer.height,
            backgroundColor: layer.colour,
            clipPath: layer.clip,
            transitionDuration: `${OPEN_MS}ms`,
          }}
        />
      ) : null}
    </OpenerContext.Provider>
  );
}
