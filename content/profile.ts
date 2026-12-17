/** Aditya's own details. The one place they live: pages read them from here. */
export const profile = {
  name: "Aditya Banerjee",
  email: "adityabanerjee171@gmail.com",
  github: "https://github.com/adiban17",
  linkedin: "https://www.linkedin.com/in/aditya-banerjee-08117b310/",
  headline: "I build AI systems, then work out why they get things wrong.",
  subline: "Machine learning, deep learning and generative AI, from training runs to tools people can use.",
  education: {
    degree: "B.Tech, Electronics and Telecommunications",
    college: "Dwarkadas J. Sanghvi College of Engineering, University of Mumbai",
    years: "2023 to 2027",
    story: "The summer after first year I took a Python course out of curiosity. I have been building models ever since, and I’m now writing a research paper as my final‑year project.",
  },
  /**
   * The site's address, with no slash at the end. The one place it lives:
   * preferred addresses, the site map, link previews and structured data read it.
   */
  siteUrl: "https://aditya-banerjee.vercel.app",
  /** False until the site is ready for the public. */
  siteLive: false as boolean,
  location: "Based in Mumbai, India. Email is the fastest way to reach me.",
  footer: {
    heading: "Hiring, or stuck on something interesting? Write to me.",
  },
} as const;

export const mailto = `mailto:${profile.email}`;
