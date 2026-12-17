import type { Result } from "@/content/projects";
import { barWidth } from "@/lib/project-page";

/**
 * One result group as bars. Each label and value is written out as text, so screen
 * readers read the numbers; the bars themselves are only a picture of them.
 */
export function ResultBars({ result }: { result: Result }) {
  const items = result.items.filter((i) => i.label.trim() !== "" && i.value.trim() !== "");
  if (items.length === 0) return null;
  return (
    <ul className="m-0 flex max-w-results list-none flex-col gap-5 p-0 font-sans text-result">
      {items.map((item) => {
        const width = barWidth(item.value);
        return (
          <li key={item.label}>
            <div className="flex justify-between gap-4">
              <span>{item.label}</span>
              <span className="font-semibold">{item.value}</span>
            </div>
            {width !== undefined ? (
              <div aria-hidden="true" className="mt-1.5 h-7.5 bg-track">
                <div className={`h-full ${item.highlight ? "bg-ink" : "bg-slate"}`} style={{ width: `${width}%` }} />
              </div>
            ) : null}
          </li>
        );
      })}
    </ul>
  );
}
