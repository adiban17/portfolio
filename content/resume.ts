import { marshResumeText } from "./experience";
import { emailButtonLabel } from "./navigation";
import { mailto, profile } from "./profile";
import { resumePdf, type ResumePdf } from "./resume-pdf";

/**
 * One line of the résumé: a school, a job, a project or a certificate.
 * Laid out like the PDF: title and date on one line, detail and place on the next, then the points.
 */
export type ResumeEntry = {
  title: string;
  /** The tools after a project's title. */
  tools?: string;
  /** Right of the title: the dates, or who gave a certificate. */
  date?: string;
  /** The line under the title: the degree or the role. */
  detail?: string;
  /** Right of that line: where. */
  place?: string;
  points?: readonly string[];
};

export type ResumeSection =
  | { heading: string; entries: readonly ResumeEntry[] }
  | { heading: string; groups: readonly { label: string; items: string }[] };

/**
 * The readable text version of the résumé, and the PDF when `npm run resume` has found one.
 * The text says what public/Aditya-Banerjee-Resume.pdf says, in the same order. Only two
 * changes: "Comapny" is spelled right, and a confidence interval is written without square
 * brackets, which the site never shows. When the PDF changes, change this to match.
 */
export const resume: {
  intro: string;
  emailLabel: string;
  contact: readonly { label: string; href?: string }[];
  sections: readonly ResumeSection[];
  pdf?: ResumePdf & { downloadLabel: string; openLabel: string };
} = {
  intro: "Read it here, or take the PDF with you.",
  emailLabel: emailButtonLabel,
  contact: [
    { label: "Mumbai, India" },
    { label: profile.email, href: mailto },
    { label: "LinkedIn", href: profile.linkedin },
    { label: "github.com/adiban17", href: profile.github },
  ],
  sections: [
    {
      heading: "Education",
      entries: [
        {
          title: "Dwarkadas J. Sanghvi College of Engineering, University of Mumbai",
          date: "Sep. 2023 – June 2027",
          detail: "Bachelor of Technology in Electronics and Telecommunication with AIML honors",
          place: "Mumbai, India",
        },
      ],
    },
    {
      heading: "Experience",
      entries: [
        {
          title: "Marsh (Fortune 500 company)",
          date: "June 2026 – December 2026",
          detail: "Data Science Intern",
          place: "Hybrid – Mumbai",
          points: marshResumeText,
        },
      ],
    },
    {
      heading: "Projects",
      entries: [
        {
          title: "Multi-Embodiment VLA Policy with Conditioning Ablations",
          tools: "PyTorch, Hugging Face, LeRobot, MuJoCo, LoRA, W&B",
          points: [
            "Built a unified Vision-Language-Action (VLA) policy pairing frozen DINOv2-small and MiniLM encoders with a lightweight transformer action head (14.8M trainable parameters), jointly trained on PushT (2-D) and FetchPush (4-D) action spaces from 206 human and 500 scripted-expert demonstrations, at <40 min/run on a single T4 GPU.",
            "Ran 30 seeded ablation runs (3 seeds × 50 roll-outs) over embodiment conditioning (learned tokens, FiLM, separate action heads) and encoder adaptation (frozen vs LoRA r = 16 vs full fine-tuning): conditioning choice did not change mean success (33–38%, no significant gap), while full fine-tuning raised PushT success from 1% to 23% (+21 pp), and LoRA matched it on FetchPush at 23% lower peak VRAM but trailed by 13 pp on PushT.",
            "Reached 68% FetchPush success (vs a 10% already-solved floor), beating a ResNet-18 BC baseline (51%) by +17 pp (paired-bootstrap 95% CI +3 to +30) while trailing it on PushT (7% vs 15%); built per-run YAML configs, git-hash logging, W&B tracking and Wilson/bootstrap significance tests, and diagnosed failure modes such as orientation errors from L1 mode-averaging.",
          ],
        },
        {
          title: "Action-Conditioned Latent World Model with CEM Planning",
          tools: "PyTorch, Gymnasium, OpenCV, NumPy, W&B",
          points: [
            "Trained a 4.2M-parameter latent world model (CNN encoder + GRU latent dynamics + decoder) on 20,000 PushT transitions from a noisy scripted expert in ~40 min on a T4; fixed representation collapse with a VICReg-style variance loss and added proprioceptive state, tracking the pusher to 2.4 px over 10-step imagined rollouts (vs 11 px with teacher forcing).",
            "Showed multi-step open-loop training cuts 10-step latent prediction error by 60% (95% CI 51–68%) over teacher forcing and raises CEM model-predictive planning success by +9.5 pp (+21.7 pp on block position) across 200 held-out goals × 3 seeds (pre-registered, Holm-corrected McNemar tests); latent planning ran 20× faster per call than pixel-space CEM.",
            "Diagnosed why the planner trailed a behavior-cloning baseline (34.7% vs 67.5%): a template-matching oracle showed imagined rollouts keep block position but lose orientation (60° vs 5.7° reconstruction error at 10 steps), and 92% of failures were model errors where the planner believed it had succeeded; a pre-registered pixel-space cost ablation ruled out the cost function.",
          ],
        },
      ],
    },
    {
      heading: "Technical skills",
      groups: [
        { label: "Languages", items: "Python" },
        { label: "AI & Agents", items: "LLMs, RAG, LangChain, AI Orchestration" },
        { label: "Data Science", items: "Pandas, NumPy, Matplotlib, Seaborn" },
        {
          label: "Machine Learning",
          items: "Scikit-Learn, Random Forest, Decision Trees, SVM, XGBoost, AdaBoost, K-Means, PCA, Anomaly Detection",
        },
        {
          label: "Deep Learning & Robotics",
          items: "PyTorch, Vision-Language-Action (VLA), World Models, CNNs, ResNet, Transformers, LoRA / PEFT, OpenCV, YOLOv8",
        },
        {
          label: "Developer & MLOps Tools",
          items: "Git, GitHub, Weights & Biases (W&B), Hugging Face, VS Code, Jupyter",
        },
      ],
    },
    {
      heading: "Achievements and certifications",
      entries: [
        { title: "Runners-Up – HackMatrix 5.0 (2nd of 472 teams, national-level hackathon)" },
        { title: "Computer System Optimizations for ML", date: "IISc Bangalore" },
        { title: "Python for Data Science (AIR 4)", date: "IIT Madras" },
        { title: "Introduction to Large Language Models", date: "IIT Delhi" },
        { title: "Foundations of Deep Learning Concepts and Applications", date: "IISc Bangalore" },
        { title: "Machine Learning Specialization", date: "Coursera – Stanford University" },
      ],
    },
  ],
  pdf: resumePdf && resumePdf.pages.length > 0
    ? { ...resumePdf, downloadLabel: "Download PDF", openLabel: "Open full screen" }
    : undefined,
};
