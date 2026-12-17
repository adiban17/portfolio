import { angleOf } from "@/lib/project-page";

/** The T-shaped block, centred on its middle, as in design/source/project-world-model.html. */
const BLOCK = "M-60 -40.7H60V-10.7H15V79.3H-15V-10.7H-60Z";

type Props = { items: readonly { value: string; label: string; description: string }[] };

/**
 * How far the imagined block has turned: each drawn at its true angle over the green goal.
 * An item whose angle can't be read, or whose words are missing, is hidden.
 */
export function AngleFigures({ items }: Props) {
  const shown = items.flatMap((item) => {
    const angle = angleOf(item.value);
    return angle !== undefined && item.label.trim() && item.description.trim() ? [{ ...item, angle }] : [];
  });
  if (shown.length === 0) return null;
  return (
    <div className="flex flex-wrap gap-x-7 gap-y-3">
      {shown.map((item) => (
        <figure key={item.value} className="m-0 min-w-0 flex-[1_1_150px]">
          <svg viewBox="-92 -92 184 184" className="block h-auto w-full" role="img" aria-label={item.description}>
            <path d={BLOCK} className="fill-green" />
            <path d={BLOCK} transform={`rotate(${item.angle})`} className="fill-slate" fillOpacity={0.86} />
          </svg>
          <figcaption className="font-sans text-figure-caption">
            <strong className="block font-serif text-figure font-medium">{item.value}</strong>
            {item.label}
          </figcaption>
        </figure>
      ))}
    </div>
  );
}
