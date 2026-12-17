import { resume } from "@/content/resume";
import { profile } from "@/content/profile";

type Props = { className?: string };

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
          <div className="flex min-w-0 flex-[4_1_min(100%,460px)] flex-col gap-6">
            {s.entries.map((e) => (
              <div key={e.title}>
                <div className="flex flex-wrap justify-between gap-x-5 gap-y-0.5">
                  <h4 className="m-0 font-sans text-resume-entry font-semibold">{e.title}</h4>
                  <span className="text-muted">{e.date}</span>
                </div>
                {(typeof e.text === "string" ? [e.text] : e.text).map((t) => (
                  <p key={t} className="m-0 mt-1.5">
                    {t}
                  </p>
                ))}
              </div>
            ))}
          </div>
        </section>
      ))}
      <section className="mt-10 flex flex-wrap gap-x-8 gap-y-2.5">
        <h3 className="m-0 flex-[1_1_150px] text-resume-heading font-medium">{resume.skills.heading}</h3>
        <p className="m-0 min-w-0 flex-[4_1_min(100%,460px)]">{resume.skills.items.join(", ")}</p>
      </section>
    </article>
  );
}
