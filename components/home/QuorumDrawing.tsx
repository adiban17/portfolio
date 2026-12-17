// The two drawings on the Quorum card, as in design/source/home.html:
// a filing packet cut into labelled documents, and one square per figure checked.

const PAGE = { width: 46, height: 66, step: 49 };
const DOCUMENT_GAP = 20;
/** How many pages each document on the home card has, in order. */
const HOME_PAGES = [3, 1, 2];
/** Text lines on a page: lengths repeat in this order, each page starting one further along. */
const LINE_LENGTHS = [30, 32, 24, 31, 18, 27];
const LINES = 5;
const LABEL_Y = 86;

type DocumentsProps = {
  labels: readonly string[];
  alt: string;
  /** How many pages each document has, in order. Defaults to the home card's. */
  pages?: readonly number[];
};

/** Where each document starts, and how wide the whole drawing is. */
function documentLayout(count: number, pages: readonly number[]) {
  const starts: number[] = [];
  let x = 0;
  for (let d = 0; d < count; d++) {
    starts.push(x);
    x += ((pages[d] ?? 1) - 1) * PAGE.step + PAGE.width + DOCUMENT_GAP;
  }
  return { starts, width: x - DOCUMENT_GAP };
}

export function QuorumDocuments({ labels, alt, pages = HOME_PAGES }: DocumentsProps) {
  const { starts, width } = documentLayout(labels.length, pages);
  return (
    <svg viewBox={`0 0 ${width} 92`} className="block h-auto w-full" role="img" aria-label={alt}>
      {labels.map((label, d) => (
        <g key={label}>
          {Array.from({ length: pages[d] ?? 1 }, (_, p) => {
            const px = starts[d] + p * PAGE.step;
            return (
              <g key={p}>
                <rect x={px} y={0} width={PAGE.width} height={PAGE.height} className="fill-paper" />
                {Array.from({ length: LINES }, (_, l) => (
                  <rect
                    key={l}
                    x={px + 7}
                    y={9 + l * 9}
                    width={LINE_LENGTHS[(d + p + l) % LINE_LENGTHS.length]}
                    height={3}
                    className="fill-slate"
                  />
                ))}
              </g>
            );
          })}
          <text x={starts[d]} y={LABEL_Y} className="fill-ink font-sans text-small font-medium">
            {label}
          </text>
        </g>
      ))}
    </svg>
  );
}

const SQUARE = 14;
const SQUARE_STEP = 17;
const PER_ROW = 20;

type ScoreProps = { right: number; blank: number; alt: string };

/** One square per figure: filled when read right, outlined when left blank. */
export function QuorumScore({ right, blank, alt }: ScoreProps) {
  const total = right + blank;
  const rows = Math.ceil(total / PER_ROW);
  const width = (Math.min(total, PER_ROW) - 1) * SQUARE_STEP + SQUARE;
  const height = (rows - 1) * SQUARE_STEP + SQUARE;
  return (
    <svg viewBox={`0 0 ${width} ${height}`} className="block h-auto w-full" role="img" aria-label={alt}>
      {Array.from({ length: total }, (_, i) => {
        const x = (i % PER_ROW) * SQUARE_STEP;
        const y = Math.floor(i / PER_ROW) * SQUARE_STEP;
        return i < right ? (
          <rect key={i} x={x} y={y} width={SQUARE} height={SQUARE} className="fill-ink" />
        ) : (
          <rect
            key={i}
            x={x + 0.75}
            y={y + 0.75}
            width={SQUARE - 1.5}
            height={SQUARE - 1.5}
            className="fill-none stroke-ink"
            strokeWidth={1.5}
          />
        );
      })}
    </svg>
  );
}
