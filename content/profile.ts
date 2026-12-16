/** Aditya's own details. The one place they live: pages read them from here. */
export const profile = {
  name: "Aditya Banerjee",
  email: "adityabanerjee171@gmail.com",
  github: "https://github.com/adiban17",
  // LinkedIn goes here once there's a real link (MY-DETAILS.md has it as TODO).
  location: "Based in Thane, India. Email is the fastest way to reach me.",
  footer: {
    heading: "Hiring, or stuck on something interesting? Write to me.",
  },
} as const;

export const mailto = `mailto:${profile.email}`;
