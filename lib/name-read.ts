/**
 * Whether the home hero still reads my name by itself. It does that once per visit, on the
 * first showing of home, and never once the visitor has touched the pad or a button first.
 * Next keeps the home page when someone leaves and re-runs its effects when they come back,
 * so this has to outlive the component: the hero keeps one at module level.
 */
export function createNameRead() {
  let settled = false;
  return {
    /** Home is being shown: should the read be scheduled? Never with reduced motion. */
    shouldStart: (reducedMotion: boolean) => !settled && !reducedMotion,
    /** The read has begun, or the visitor got there first. Either way, no more reading by itself. */
    settle: () => {
      settled = true;
    },
  };
}

export type NameRead = ReturnType<typeof createNameRead>;
