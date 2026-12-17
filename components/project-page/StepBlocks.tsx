import { stepBasis, stepColours } from "@/lib/project-page";

/** Full class names, so Tailwind finds both. */
const basis = { pair: "flex-[1_1_max(180px,40%)]", row: "flex-[1_1_190px]" };

type Props = { steps: readonly { title: string; text: string }[] };

/** Steps as blocks running light to dark. They wrap onto new rows when the column narrows. */
export function StepBlocks({ steps }: Props) {
  const shown = steps.filter((s) => s.title.trim() !== "" && s.text.trim() !== "");
  const colours = stepColours(shown.length);
  if (shown.length === 0) return null;
  return (
    <ol className="m-0 flex list-none flex-wrap p-0">
      {shown.map((s, i) => (
        <li
          key={s.title}
          className={`min-w-0 ${basis[stepBasis(shown.length)]} p-5.5 pb-6.5 ${colours[i].background} ${colours[i].text} ${colours[i].dark ? "on-dark" : ""}`}
        >
          <h3 className="m-0 mb-2 text-step-title font-medium">{s.title}</h3>
          <p className="m-0 font-sans text-step">{s.text}</p>
        </li>
      ))}
    </ol>
  );
}
