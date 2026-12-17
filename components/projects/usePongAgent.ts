"use client";

// Loads the trained agent's weights (pong-agent/weights.json) only when its table is about to be
// seen, so the page around it stays fast. If they fail to load, it says so and can try again.
// There is no other opponent: without the agent, the game doesn't start.

import { useCallback, useEffect, useRef, useState, type RefObject } from "react";
import { loadAgent, type Agent, type AgentFile } from "@/lib/pong-agent";

export type AgentStatus = "waiting" | "loading" | "ready" | "failed";

/** How far ahead of the viewport the table counts as about to be seen: one screen. */
const AHEAD = "100% 0px";

export function usePongAgent(watch: RefObject<Element | null>) {
  const [state, setState] = useState<{ status: AgentStatus; agent?: Agent }>({ status: "waiting" });
  /** The agent once loaded. Effects run again when a page comes back after Back; it isn't loaded twice. */
  const loaded = useRef<Agent | undefined>(undefined);

  const load = useCallback(() => {
    if (loaded.current) return;
    setState({ status: "loading" });
    import("@/pong-agent/weights.json")
      .then((m) => {
        loaded.current = loadAgent(m.default as AgentFile);
        setState({ status: "ready", agent: loaded.current });
      })
      .catch(() => setState({ status: "failed" }));
  }, []);

  useEffect(() => {
    const el = watch.current;
    if (!el || loaded.current) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        io.disconnect();
        load();
      },
      { rootMargin: AHEAD },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [watch, load]);

  return { status: state.status, agent: state.agent, retry: load };
}
