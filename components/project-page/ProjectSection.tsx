import type { Block, Project, Section } from "@/content/projects";
import { grokkingCurve } from "@/content/grokking-curve";
import { demoWord } from "@/lib/content";
import { resultsFor } from "@/lib/project-page";
import { AngleFigures } from "./AngleFigures";
import { ResultBars } from "./ResultBars";
import { StepBlocks } from "./StepBlocks";
import { Tally } from "./Tally";
import { TrainingCurve } from "./TrainingCurve";

function StoryBlock({ project, block }: { project: Project; block: Block }) {
  switch (block.kind) {
    case "text":
      return block.text.trim() ? <p className="m-0 max-w-story">{block.text}</p> : null;
    case "steps":
      return <StepBlocks steps={block.steps} />;
    case "tally":
      return <Tally right={block.right} blank={block.blank} alt={block.alt} />;
    case "figures":
      return <AngleFigures items={block.items} />;
    case "curve": {
      // Grokking's own run is the only curve so far.
      const words = (["train", "test", "steps", "memorised", "clicked", "step"] as const).map((k) => demoWord(project, k));
      if (words.some((w) => w.trim() === "")) return null;
      const [train, test, steps, memorised, clicked, step] = words;
      return <TrainingCurve points={grokkingCurve} alt={block.alt} words={{ train, test, steps, memorised, clicked, step }} />;
    }
  }
}

type Props = { project: Project; section: Section };

/** One plain section: heading on the left, the story in the middle, the side note on the right. */
export function ProjectSection({ project, section }: Props) {
  const results = resultsFor(project, section.heading);
  const note = section.sideNote?.trim();
  return (
    <section className="flex flex-wrap gap-x-section-gap gap-y-5 px-page pt-section-top">
      <h2 className="m-0 min-w-0 flex-[1_1_240px] text-project-section">{section.heading}</h2>
      <div className="flex min-w-0 flex-[3_1_min(100%,560px)] flex-col gap-6.5 font-serif text-story">
        {results
          .filter((r) => r.place !== "after")
          .map((r, i) => (
            <ResultBars key={i} result={r} />
          ))}
        {section.blocks.map((b, i) => (
          <StoryBlock key={i} project={project} block={b} />
        ))}
        {results
          .filter((r) => r.place === "after")
          .map((r, i) => (
            <ResultBars key={i} result={r} />
          ))}
      </div>
      {/* Without a note the column stays, empty, so the story lines up with the sections above. */}
      {note ? (
        <aside className="min-w-0 flex-[1_1_200px] pt-2 text-small text-muted">{note}</aside>
      ) : (
        <div aria-hidden="true" className="min-w-0 flex-[1_1_200px]" />
      )}
    </section>
  );
}
