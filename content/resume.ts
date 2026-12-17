import { marshResumeText } from "./experience";
import { emailButtonLabel } from "./navigation";
import { mailto, profile } from "./profile";
import { resumePdf, type ResumePdf } from "./resume-pdf";

/** One paragraph, or several. */
type ResumeEntry = { title: string; date: string; text: string | readonly string[] };

/** The readable text version of the résumé, and the PDF when `npm run resume` has found one. */
export const resume: {
  intro: string;
  emailLabel: string;
  contact: readonly { label: string; href?: string }[];
  sections: readonly { heading: string; entries: readonly ResumeEntry[] }[];
  skills: { heading: string; items: readonly string[] };
  pdf?: ResumePdf & { downloadLabel: string; openLabel: string };
} = {
  intro: "Read it here, or take the PDF with you.",
  emailLabel: emailButtonLabel,
  contact: [
    { label: "Mumbai, India" },
    { label: profile.email, href: mailto },
    { label: "github.com/adiban17", href: profile.github },
    { label: "LinkedIn", href: profile.linkedin },
  ],
  sections: [
    {
      heading: "Experience",
      entries: [{
        title: "Data Science Intern, Marsh",
        date: "June to December 2026",
        text: marshResumeText,
      }],
    },
    {
      heading: "Projects",
      entries: [
        {
          title: "Latent world model with planning",
          date: "November 2026",
          text: "Trained a 4.2M‑parameter world model from pixels and planned with it on 200 unseen goals. Training on ten‑step rollouts cut ten‑step prediction error by 60% against one‑step training. Traced 361 of 392 planning failures to the model, not the planner.",
        },
        {
          title: "Vision‑language‑action policy for two robots",
          date: "November 2026",
          text: "One model for two simulated robots, tested over 30 training runs. Best variant reached 68% success on the arm task and 7% on the harder pushing task.",
        },
        {
          title: "Quorum",
          date: "December 2026",
          text: "Email‑driven pipeline that splits, classifies and reconciles SEC filings. 0.99 macro F1 on document type for companies it had never seen.",
        },
      ],
    },
    {
      heading: "Education",
      entries: [{
        title: profile.education.degree,
        date: profile.education.years,
        text: `${profile.education.college}. Final‑year research paper in progress.`,
      }],
    },
  ],
  skills: {
    heading: "Skills",
    items: ["Python", "PyTorch", "Transformers", "scikit‑learn", "pandas", "SQL", "Streamlit", "Weights and Biases"],
  },
  pdf: resumePdf && resumePdf.pages.length > 0
    ? { ...resumePdf, downloadLabel: "Download PDF", openLabel: "Open full screen" }
    : undefined,
};
