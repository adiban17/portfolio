// Quorum's piece on its page. Kept apart from the content so the browser only loads this.

/** The filing packet on Quorum's page, from design/source/project-quorum.html. */
export const PACKET = {
  /** Pages in each document, in order: 10-K, EX-21, EX-23, EX-31, 10-Q. */
  pages: [4, 1, 1, 2, 3] as readonly number[],
  pageWidth: 58,
  pageHeight: 82,
  pageStep: 61,
  /** How far apart the documents spread once split. */
  spread: 30,
  height: 112,
};

/** Where each document starts when the packet is in one piece, and how wide the drawing is once spread out. */
export function packetLayout(pages: readonly number[] = PACKET.pages) {
  const starts: number[] = [];
  let x = 0;
  for (const n of pages) {
    starts.push(x);
    x += n * PACKET.pageStep;
  }
  const packed = x - (PACKET.pageStep - PACKET.pageWidth);
  return { starts, width: packed + (pages.length - 1) * PACKET.spread };
}

/** How far each document slides at a step: all together in the middle when it arrives, spread out after. */
export function packetOffsets(step: number, count: number = PACKET.pages.length): number[] {
  const middle = ((count - 1) * PACKET.spread) / 2;
  return Array.from({ length: count }, (_, i) => (step > 0 ? i * PACKET.spread : middle));
}

/** Quorum's four steps: names show from the third, ticks from the fourth. */
export const QUORUM_STEPS = 4;
export const showsLabels = (step: number) => step >= 2;
export const showsTicks = (step: number) => step >= 3;
