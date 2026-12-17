import type { Tone } from "@/lib/theme";

/**
 * Every project, in the approved words (design/source/) with Aditya's details.
 * Anything not known yet is left out altogether, and the site hides that part.
 */

export type CategoryId = "machine-learning" | "ai-engineering" | "hackathons" | "learning";

export type Category = {
  /** Also the value of ?type= on /projects. */
  id: CategoryId;
  name: string;
  description: string;
};

export const filterAll = {
  label: "Everything",
  groupLabel: "Filter projects",
  /** Read out to screen readers when the filter changes. {count} and {category} are filled in. */
  showing: "Showing {count} projects",
  showingOne: "Showing 1 project",
  showingIn: "Showing {count} projects in {category}",
  showingInOne: "Showing 1 project in {category}",
};

export const categories: readonly Category[] = [
  { id: "machine-learning", name: "Machine learning", description: "Models I trained from scratch, with the results I expected and the ones I didn’t." },
  { id: "ai-engineering", name: "AI engineering", description: "Systems that have to run unattended and still be right in the morning." },
  { id: "hackathons", name: "Hackathons", description: "Built fast, with other people, against a clock." },
  { id: "learning", name: "Learning", description: "Papers I rebuilt by hand, so I could stop taking them on trust." },
];

export type Fact = { label: string; value: string; href?: string };

export type Block =
  | { kind: "text"; text: string }
  | { kind: "steps"; steps: readonly { title: string; text: string }[] }
  | { kind: "figures"; items: readonly { value: string; label: string; description: string }[] }
  /** One square per figure: filled when right, outlined when left blank. `alt` gives the numbers as words. */
  | { kind: "tally"; right: number; blank: number; alt: string }
  /** My grokking run's training curve (content/grokking-curve.ts). `alt` gives the result as words. */
  | { kind: "curve"; alt: string };

export type Section = {
  heading: string;
  blocks: readonly Block[];
  sideNote?: string;
};

export type Result = {
  /** The heading of the section this result belongs in. */
  section: string;
  /** `highlight` marks the bar drawn in ink rather than slate, as in the design. */
  items: readonly { label: string; value: string; highlight?: true }[];
  /** Whether the bars come before the section's words (the default) or after them. */
  place?: "before" | "after";
};

export type Project = {
  slug: string;
  title: string;
  category: CategoryId;
  /** One line, as on the card on /projects. */
  summary: string;
  tools: readonly string[];
  /** Left out for a project that is only a card. */
  colour?: Tone;
  date?: string;
  /** Where it was built, for a hackathon project, e.g. "Hackmatrix 5.0". */
  event?: string;
  /** How it placed, for a hackathon project. */
  placing?: string;
  /** An outside link for a project without its own page. The card links there when set. */
  link?: string;
  repo?: string;
  facts: readonly Fact[];
  sections: readonly Section[];
  results: readonly Result[];
  /** Present when the project has its own page at /projects/[slug]. */
  page?: {
    lead: string;
    /** Slug of the project in the "Next project" band. */
    next: string;
  };
  /** Words for the drawing, clips or game on the card and the page. */
  demo?: Readonly<Record<string, string | readonly string[]>>;
  /** Words on the home page card, where they differ from the /projects card. */
  home?: {
    summary?: string;
    /** Quorum's score on unseen companies: figures read right, and figures left blank. */
    score?: { right: number; blank: number };
  };
};

export const projectLabels = {
  back: "All projects",
  next: "Next project",
  code: "Code",
  onGitHub: "On GitHub",
};

const code = (href: string): Fact => ({ label: projectLabels.code, value: projectLabels.onGitHub, href });
const text = (t: string): Block => ({ kind: "text", text: t });

/** Quorum's score on unseen companies, shown on the home card and its own page. */
const quorumScore = { right: 94, blank: 24 };
const quorumScoreAlt = "118 figures: 94 read correctly, 24 left blank, none wrong";

const quorumRepo = "https://github.com/adiban17/Quorum";
const worldModelRepo = "https://github.com/adiban17/pusht-latent-world-model";
const twoRobotsRepo = "https://github.com/adiban17/vla-multiembodiment";
const grokkingRepo = "https://github.com/adiban17/grokking-mod97";

export const projects: readonly Project[] = [
  {
    slug: "quorum",
    title: "Quorum reads SEC filings and checks the numbers",
    category: "ai-engineering",
    summary: "Email in, filings split and sorted, every figure checked against the SEC’s own data. Anything doubtful goes to a person.",
    tools: ["Python", "scikit‑learn", "SQLAlchemy", "Streamlit"],
    colour: "green",
    date: "December 2026",
    repo: quorumRepo,
    facts: [
      { label: "Built", value: "December 2026" },
      { label: "Data", value: "Real filings from 40 companies" },
      { label: "Made with", value: "Python, scikit‑learn, Streamlit" },
      code(quorumRepo),
    ],
    sections: [
      {
        heading: "The job it replaces",
        blocks: [text("Someone watches a shared mailbox. Someone else cuts up the PDFs, labels each piece and types six numbers into a spreadsheet. A third person checks the typing. Quorum does that, and people only see what needs a decision.")],
        sideNote: "It’s the public cousin of the work I did at Marsh, rebuilt from scratch on public data.",
      },
      {
        heading: "How it works",
        blocks: [{ kind: "steps", steps: [
          { title: "Split", text: "Finds where one document ends and the next begins." },
          { title: "Label", text: "Names each piece, such as annual report or exhibit." },
          { title: "Read", text: "Finds the right page, table and row, and remembers where." },
          { title: "Check", text: "Compares every figure with the SEC’s data." },
          { title: "Route", text: "Sends it to the right analyst, or to review." },
        ] }],
        sideNote: "Each stage saves its work, so a crash picks up where it stopped.",
      },
      {
        heading: "Can you trust it?",
        blocks: [
          { kind: "tally", ...quorumScore, alt: quorumScoreAlt },
          text("Six headline figures from each of 20 annual reports, all from companies it had never seen. It read 94 correctly and left 24 blank. It never reported a wrong one."),
          text("For this kind of work a blank is fine. A confident wrong number isn’t."),
        ],
        sideNote: "118 figures could be compared. The other two aren’t in the SEC’s data. Document labels scored 0.99 macro F1 and page splits 0.92 F1 on the same unseen companies.",
      },
      {
        heading: "The bug that made me look good",
        blocks: [
          text("Early on, my page splitter was suspiciously brilliant. It turned out that rendered filings carried a hidden header line, and it was sitting on 1,013 of 1,343 document starts. The model was reading the answer."),
          text("I stripped it out, rendered every document again and retrained. The score that’s left is real."),
        ],
        sideNote: "Found by reading the model’s mistakes one at a time.",
      },
    ],
    results: [],
    page: {
      lead: "An email lands with a thick PDF stapled together from several filings. Quorum pulls it apart, reads the headline figures, compares each one with the SEC’s own records and hands anything doubtful to a person.",
      next: "world-model",
    },
    demo: {
      label: "What happens to one email",
      steps: ["Arrives", "Splits", "Labels", "Checks"],
      captions: [
        "One email, one PDF, eleven pages. Nobody has said what’s inside.",
        "It finds the seams between documents.",
        "It names each one. A 10‑K is an annual report.",
        "It reads six figures from the annual report and checks each against the SEC.",
      ],
      documents: ["10‑K", "EX‑21", "EX‑23", "EX‑31", "10‑Q"],
      homeDocuments: ["10‑K", "EX‑21", "10‑Q"],
      figures: ["Revenue", "Net income", "Earnings per share", "Total assets", "Cash", "Operating cash flow"],
      packetAlt: "An eleven page packet being cut into five documents",
      homePacketAlt: "A filing packet cut into labelled documents",
      scoreAlt: quorumScoreAlt,
      homeScore: "118 figures from unseen companies. 94 right, 24 left blank, none wrong.",
    },
    home: {
      summary: "Email in, filings split and sorted, every figure checked against the SEC’s own data.",
      score: quorumScore,
    },
  },
  {
    slug: "world-model",
    title: "My world model forgets which way the block is facing",
    category: "machine-learning",
    summary: "A 4.2M‑parameter model that imagines ten steps ahead, then plans inside its own imagination.",
    tools: ["PyTorch", "latent dynamics", "model‑predictive control"],
    colour: "paper",
    date: "November 2026",
    repo: worldModelRepo,
    facts: [
      { label: "Finished", value: "November 2026" },
      { label: "Model size", value: "4.2M parameters" },
      { label: "Trained on", value: "19,000 recorded moves" },
      code(worldModelRepo),
    ],
    sections: [
      {
        heading: "The task",
        blocks: [text("A round pusher has to slide a T‑shaped block into a goal position. Place is not enough. The block has to face the right way too, and the model only gets camera images to work from.")],
        sideNote: "An attempt counts when the block is within 20 px and 20° of the goal.",
      },
      {
        heading: "What I built",
        blocks: [
          text("Three parts, each simple on its own."),
          { kind: "steps", steps: [
            { title: "See", text: "An encoder squeezes each camera frame into 256 numbers." },
            { title: "Imagine", text: "A dynamics model rolls those numbers ten steps forward, one action at a time." },
            { title: "Choose", text: "A planner tries 128 plans, refines them over four rounds, takes the first move of the best one, then starts again." },
          ] },
        ],
        sideNote: "Training took about 39 minutes on a free Kaggle T4.",
      },
      {
        heading: "What went wrong",
        blocks: [
          text("Early on I blamed the planner. I gave it a sharper way to score plans and nothing changed. So I measured what the model was imagining instead."),
          { kind: "figures", items: [
            { value: "7.0°", label: "off after 1 imagined step", description: "Imagined block turned 7.0 degrees away from the real one" },
            { value: "36.2°", label: "after 5 steps", description: "Imagined block turned 36.2 degrees away from the real one" },
            { value: "60.2°", label: "after 10 steps", description: "Imagined block turned 60.2 degrees away from the real one" },
          ] },
          text("The planner was doing its job. It was planning towards a picture that had already lost the angle. In 361 of its 392 failures, it believed it had reached the goal."),
        ],
        sideNote: "Average angle error over 500 test clips. Encoding and redrawing a real frame costs only 5.7°, so the detail is lost while imagining, not while seeing. The direction of turn shown here is illustrative.",
      },
      {
        heading: "How it compares",
        blocks: [text("Simply copying an expert beat everything I built. Planning in full images also won, but took about twenty times longer to choose each move.")],
        sideNote: "Success over 200 unseen goals. Three planner seeds each, except planning in images, which ran once.",
      },
      {
        heading: "What I took from it",
        blocks: [text("A planner can only optimise what its model imagines. Now I check what survives the imagination before I touch the search.")],
      },
    ],
    results: [{
      section: "How it compares",
      items: [
        { label: "Copying an expert", value: "67.5%" },
        { label: "Planning in full images", value: "49.5%" },
        { label: "My world model", value: "34.7%", highlight: true },
        { label: "Same model, trained one step at a time", value: "25.2%" },
        { label: "Random moves", value: "10.5%" },
      ],
    }],
    page: {
      lead: "I trained a small model to imagine the future, then let a planner choose actions inside that imagination. More often than not, the block reached the right place. Too often, it was pointing the wrong way.",
      next: "two-robots",
    },
    demo: {
      label: "Real and imagined, side by side",
      real: "What happened",
      imagined: "What the model imagined",
      homeImagined: "What it imagined",
      realAlt: "Real frame of the block",
      imaginedAlt: "Imagined frame of the block",
      homeRealAlt: "Real simulator frames of a T-shaped block being pushed",
      homeImaginedAlt: "The same push as the model imagined it, dissolving into a blur",
      cardRealAlt: "Eleven real frames of the block being pushed",
      cardImaginedAlt: "The same eleven frames as imagined, turning into a blur",
      play: "Play",
      pause: "Pause",
      /** The round button on the home card. */
      pauseFilms: "Pause the films",
      playFilms: "Play the films",
      startingFrame: "Starting frame",
      stepAhead: "step ahead",
      stepsAhead: "steps ahead",
      /** What screen readers call the slider, so its name doesn't change as it moves. */
      sliderLabel: "Steps ahead",
      // Eleven 120 × 120 frames side by side.
      realStrip: "/media/world-model-real.png",
      imaginedStrip: "/media/world-model-imagined.png",
    },
    home: { summary: "It imagines ten steps ahead, then plans with what it sees." },
  },
  {
    slug: "two-robots",
    title: "One policy, two robots",
    category: "machine-learning",
    summary: "One vision‑language‑action model drives an arm and a flat pusher. Thirty training runs to find out how it should be told which is which.",
    tools: ["PyTorch", "DINOv2", "LoRA"],
    colour: "ink",
    date: "November 2026",
    repo: twoRobotsRepo,
    facts: [
      { label: "Finished", value: "November 2026" },
      { label: "Training runs", value: "30" },
      { label: "Trained from scratch", value: "A 15M‑parameter transformer" },
      code(twoRobotsRepo),
    ],
    sections: [
      {
        heading: "The question",
        blocks: [text("A vision‑language‑action model looks, reads and moves. If it has to control two bodies with different controls, how should you tell it which one it’s driving?")],
        sideNote: "It learns by imitation. Nobody writes rules or rewards, it copies recorded demonstrations.",
      },
      {
        heading: "What I built",
        blocks: [
          text("One shared brain, with pretrained eyes and ears."),
          { kind: "steps", steps: [
            { title: "Look", text: "DINOv2, a pretrained vision model, reads the last two camera frames." },
            { title: "Listen", text: "A small language model turns the instruction into numbers." },
            { title: "Decide", text: "A transformer I trained combines them and plans ahead." },
            { title: "Move", text: "It writes the next 16 actions in that robot’s own format." },
          ] },
        ],
      },
      {
        heading: "What I expected to matter",
        blocks: [text("I tried three ways of telling the model which robot it had: separate outputs, a learned tag, and adjusting every layer. On the arm they finished close together.")],
        sideNote: "Success on the arm task over 150 attempts each, three training seeds. Only the gap between first and third place held up statistically, and it was small.",
      },
      {
        heading: "What really mattered",
        blocks: [text("On the harder flat task, all three stayed below 8%. The fix was letting the pretrained eyes keep learning.")],
        sideNote: "Success on the flat pushing task. Same training budget for all three. LoRA used 23% less GPU memory than full training.",
      },
      {
        heading: "Where it still fails",
        blocks: [text("I watched the videos. It gets the block to the right spot at the wrong angle, then stops trying. It pins the block against a wall. And sometimes the arm blocks its own camera and has to guess.")],
      },
    ],
    results: [
      {
        section: "What I expected to matter",
        place: "after",
        items: [
          { label: "Separate outputs per robot", value: "68.0%", highlight: true },
          { label: "A learned tag", value: "64.7%" },
          { label: "Adjusting every layer", value: "59.3%" },
          { label: "ResNet‑18 trained for the arm alone", value: "51.3%" },
          { label: "Doing nothing", value: "10.0%" },
        ],
      },
      {
        section: "What really mattered",
        place: "after",
        items: [
          { label: "Vision fully trained", value: "22.7%", highlight: true },
          { label: "Vision lightly tuned with LoRA", value: "9.3%" },
          { label: "Vision frozen", value: "1.3%" },
        ],
      },
    ],
    page: {
      lead: "I trained one network to drive two very different robots from a camera image and a written instruction. Then I tested what actually helps it know which body it’s in.",
      next: "ping-pong",
    },
    demo: {
      label: "Both robots at work",
      arm: "The arm",
      armNote: "Seven joints. Each action is four numbers.",
      pusher: "The flat pusher",
      pusherNote: "A disc on a table. Each action is two numbers.",
      caption: "Two successes, chosen from the best training run. The averages below are lower.",
      armAlt: "Robot arm pushing a cube onto a red target",
      pusherAlt: "Round pusher sliding a T-shaped block onto its target",
      homeArmAlt: "Simulated robot arm pushing a cube to a red target",
      homePusherAlt: "Simulated pusher sliding a T-shaped block onto its green target",
      cardArmAlt: "Simulated robot arm above a cube",
      cardPusherAlt: "T-shaped block partly covering its target",
      armClip: "/media/arm-success.gif",
      armStill: "/media/arm-still.png",
      pusherClip: "/media/pusher-success.gif",
      pusherStill: "/media/pusher-still.png",
      play: "Play",
      pause: "Pause",
      /** The round button on the home and /projects cards. */
      pauseClips: "Pause the clips",
      playClips: "Play the clips",
    },
    home: { summary: "It sees a camera image, reads an instruction and moves the right robot." },
  },
  {
    slug: "ping-pong",
    title: "Think you can beat my ping pong agent?",
    category: "machine-learning",
    summary: "An agent that learned ping pong by playing. You can take the other paddle.",
    tools: ["Reinforcement learning", "PPO"],
    colour: "blue",
    date: "December 2026",
    facts: [
      { label: "Built", value: "December 2026" },
      { label: "Method", value: "Reinforcement learning" },
      { label: "Algorithm", value: "PPO" },
    ],
    sections: [
      {
        heading: "The idea",
        blocks: [text("I never told the agent where to stand or how to hit the ball. It got points for good outcomes and worked out the rest. That’s reinforcement learning: try something, see what happens, do more of what worked.")],
      },
      {
        heading: "How it learned",
        blocks: [
          { kind: "steps", steps: [
            { title: "Watch", text: "It sees six numbers: where the ball is, how fast it’s moving, and where both paddles are." },
            { title: "Act", text: "Sixty times a second, it moves its paddle up, down or not at all." },
            { title: "Score", text: "It gets a point for winning a rally, loses one for losing it, and a little for each return." },
            { title: "Adjust", text: "PPO nudges the network towards what worked, in small safe steps." },
          ] },
        ],
        sideNote: "It trained for 10 million steps, about 46 hours of play at game speed. That took 11 minutes on an Apple M1.",
      },
      {
        heading: "What surprised me",
        blocks: [text("I trained my first version in January on a different table, with different rules. When I moved it to this one without any retraining, it still won 297 of 300 games against a simulated average player.")],
      },
      {
        heading: "What I took from it",
        blocks: [text("Most versions beat my simulated players easily, so the numbers couldn’t tell me which one was fun. I ended up playing them myself to choose. Next time I’d build tougher test players first.")],
      },
    ],
    results: [],
    page: {
      lead: "Nobody taught it how to play. It started by missing everything, and got better by playing again and again.",
      next: "grokking",
    },
    demo: {
      label: "Play ping pong",
      tableAlt: "Ping pong table. Move up and down, or use the arrow keys, to steer the left paddle.",
      hint: "Move up and down over the table, or use the ↑ and ↓ keys, to steer the left paddle.",
      play: "Play to three",
      stop: "Stop",
      again: "Play again",
      you: "You",
      agent: "agent",
      won: "You won",
      lost: "It won",
      to: "to",
      loading: "Loading the agent…",
      failed: "The agent didn’t load.",
      retry: "Try again",
    },
  },
  {
    slug: "grokking",
    title: "Watching a tiny network suddenly get it",
    category: "learning",
    summary: "A small reproduction of grokking (Power et al., 2022): a network memorises modular addition, then much later works out the rule.",
    tools: ["PyTorch", "paper reproduction"],
    colour: "paper",
    date: "December 2026",
    repo: grokkingRepo,
    facts: [
      { label: "Done", value: "December 2026" },
      { label: "Paper", value: "Power et al., 2022" },
      { label: "Task", value: "Modular addition" },
      code(grokkingRepo),
    ],
    sections: [
      {
        heading: "The puzzle",
        blocks: [text("Clock arithmetic has a simple rule: add two numbers and wrap around. Each square above is one sum, shaded by its answer. The stripes are the rule. The question is when a network sees the stripes, rather than memorising the squares.")],
        sideNote: "This delayed understanding is called grokking.",
      },
      {
        heading: "What I did",
        blocks: [text("I rebuilt the experiment at a small scale on a free GPU, to see it happen with my own eyes instead of taking the paper’s word for it.")],
      },
      {
        heading: "What I saw",
        blocks: [
          { kind: "curve", alt: "Training and test accuracy over 20,000 steps. Training accuracy reached 99% by step 400. Test accuracy stayed near 50% until about step 1,700, then rose and reached 99% at step 2,700, and stayed there." },
          text("It had memorised the training set by step 400, but didn’t get the test set right until step 2,700, nearly seven times as long. Two repeat runs clicked at steps 2,700 and 2,200. With weight decay switched off, it never clicked in 20,000 steps."),
        ],
        sideNote: "Before it clicked, it already got about half the test set right. My best guess is that a + b and b + a share an answer, so it had often seen the swapped sum.",
      },
      {
        heading: "Why I keep thinking about it",
        blocks: [text("A model can look finished and still not have understood anything. If you only watch the training score, you’d never know.")],
      },
    ],
    results: [],
    page: {
      lead: "Teach a small network to add numbers on a clock face. It memorises the answers almost at once, but still gets about half of the new ones wrong. Keep going long after it looks finished, and it suddenly understands.",
      next: "quorum",
    },
    demo: {
      label: "Addition that wraps around",
      gridAlt: "Addition table shaded by the answer. The stripes repeat each time the numbers wrap around.",
      slider: "Wraps around at",
      /** What screen readers call the slider, so its name doesn't change as it moves. */
      sliderLabel: "Clock size",
      train: "Training accuracy",
      test: "Test accuracy",
      steps: "Steps, on a log scale",
      memorised: "Memorised",
      clicked: "Clicked",
      step: "step",
      cardGridAlt: "Addition table modulo 17, shaded by the answer",
    },
  },
  {
    slug: "kaze",
    title: "Kaze",
    category: "hackathons",
    summary: "An emergency resource allocation system.",
    tools: [],
    event: "Hackmatrix 5.0",
    date: "2026",
    placing: "Finished runners up.",
    facts: [],
    sections: [],
    results: [],
  },
];
