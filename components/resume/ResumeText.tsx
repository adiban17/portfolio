import { resume, type ResumeEntry } from "@/content/resume";
import { profile } from "@/content/profile";

type Props = { className?: string };

/** One school, job, project or certificate, laid out like the PDF. */
function Entry({ title, tools, date, detail, place, points }: ResumeEntry) {
  return (
    <div>
      <div className="flex flex-wrap justify-between gap-x-5 gap-y-0.5">
        <h4 className="m-0 font-sans text-resume-entry font-semibold">{title}</h4>
        {date ? <span className="text-muted">{date}</span> : null}
      </div>
      {tools ? <p className="m-0 mt-0.5 text-muted">{tools}</p> : null}
      {detail || place ? (
        <div className="mt-0.5 flex flex-wrap justify-between gap-x-5 gap-y-0.5 text-muted">
          {detail ? <span>{detail}</span> : null}
          {place ? <span>{place}</span> : null}
        </div>
      ) : null}
      {points?.length ? (
        <ul className="m-0 mt-2 flex list-disc flex-col gap-1.5 pl-5">
          {points.map((t) => (
            <li key={t}>{t}</li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}

/** The résumé as real text: the whole thing on phones, and for screen readers everywhere. */
export function ResumeText({ className = "" }: Props) {
  return (
    <article className={`bg-paper p-resume-paper text-resume ${className}`.trim()}>
      <h2 className="m-0 text-resume-name">{profile.name}</h2>
      <p className="m-0 mt-3 flex flex-wrap gap-x-5.5 gap-y-1 text-muted">
        {resume.contact.map((c) =>
          c.href ? (
            <a key={c.label} href={c.href} className="tap-area">
              {c.label}
            </a>
          ) : (
            <span key={c.label}>{c.label}</span>
          ),
        )}
      </p>
      {resume.sections.map((s) => (
        <section key={s.heading} className="mt-10 flex flex-wrap gap-x-8 gap-y-2.5">
          <h3 className="m-0 flex-[1_1_150px] text-resume-heading font-medium">{s.heading}</h3>
          {"groups" in s ? (
            <div className="flex min-w-0 flex-[4_1_min(100%,460px)] flex-col gap-1.5">
              {s.groups.map((g) => (
                <p key={g.label} className="m-0">
                  <span className="font-semibold">{g.label}:</span> {g.items}
                </p>
              ))}
            </div>
          ) : (
            <div
              className={`flex min-w-0 flex-[4_1_min(100%,460px)] flex-col ${s.entries.some((e) => e.points?.length) ? "gap-6" : "gap-3"}`}
            >
              {s.entries.map((e) => (
                <Entry key={e.title} {...e} />
              ))}
            </div>
          )}
        </section>
      ))}
    </article>
  );
}
