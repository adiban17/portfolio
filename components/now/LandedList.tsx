import { landedColumns } from "@/lib/now-layout";

/** Full class names, so Tailwind finds them all. */
const columns: Record<number, string> = {
  1: "wide:grid-cols-1",
  2: "wide:grid-cols-2",
  3: "wide:grid-cols-3",
  4: "wide:grid-cols-4",
};

type Props = { heading: string; items: readonly { title: string; text: string }[] };

/** Finished things: square, straight tiles in rows that come out even. */
export function LandedList({ heading, items }: Props) {
  const shown = items.filter((x) => x.title.trim() !== "");
  if (shown.length === 0) return null;
  const many = shown.length > 1;
  return (
    <section className="px-page pt-landed-top">
      <h2 className="m-0 text-home-sub">{heading}</h2>
      <ul className={`m-0 mt-7 grid list-none grid-cols-1 gap-2.5 p-0 ${many ? "btn:grid-cols-2" : ""} ${columns[landedColumns(shown.length)]}`}>
        {shown.map((x) => (
          <li key={x.title} className="min-w-0 bg-slate px-5.5 pt-5.5 pb-6.5">
            <h3 className="m-0 font-sans text-landed font-semibold">{x.title}</h3>
            {x.text.trim() ? <p className="m-0 mt-1.5">{x.text}</p> : null}
          </li>
        ))}
      </ul>
    </section>
  );
}
