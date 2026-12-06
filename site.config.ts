// ─────────────────────────────────────────────────────────────
//  Everything about you lives here. Edit this file to change the
//  About page, the résumé PDF, the header and the footer.
//  Blog posts live in content/posts/*.md — see README.md.
// ─────────────────────────────────────────────────────────────

export const site = {
  name: "Sreeraj R",
  role: "Software Engineer",
  location: "Kerala, India",
  // Where the site is published (used for the sitemap and link previews).
  // If you move to your own domain, change this and remove BASE_PATH from .github/workflows/deploy.yml.
  url: "https://sreeraj0801.github.io/personal_portfolio",
  description:
    "Sreeraj R, software engineer in Kerala, India. Posts on building web interfaces, Node.js services and AI data pipelines.",

  email: "0801.sreeraj.r@gmail.com",
  links: [
    { label: "GitHub", href: "https://github.com/Sreeraj0801/" },
    { label: "LinkedIn", href: "https://www.linkedin.com/in/sreeraj-r-255b97241" },
  ],

  // The PDF in /public. Run `npm run resume` to regenerate it from the About page,
  // or drop your own file at public/resume.pdf.
  resumePdf: "/resume.pdf",

  // "Say hello" opens the visitor's email app with this already filled in.
  hello: {
    subject: "Hello Sreeraj",
    body: "Hi Sreeraj,\n\nI found your site and wanted to say hello.\n\n",
  },


  // ==double equals== = yellow marker, !!double bangs!! = red pen. Same as in posts.
  intro:
    "I’m Sreeraj, a software engineer in Kerala, India. I build ==web interfaces and the services behind them==, and I write down what I learn along the way.",
  story:
    "Three years ago I started my career at Zero Pixels as a UI developer. Since then I’ve moved from building interfaces on my own to working in a team, and then to ==building an AI data pipeline as its only developer==.",

  experience: [
    {
      title: "Software Engineer",
      org: "Zero Pixels",
      when: "2023 to present",
      points: [
        "Built web and user interfaces with React and Next.js for almost all of the company’s products.",
        "Delivered projects as the sole developer, from development through deployment and handover. They are still running.",
        "Joined a team in year two, took part in design discussions and worked on Node.js and Express.js services.",
      ],
    },
  ],

  skills: [
    { group: "Frontend", items: "React, Next.js, JavaScript" },
    { group: "Backend", items: "Node.js, Express.js, .NET, Python, Azure Functions" },
    { group: "Data", items: "SQL, MongoDB, Kafka" },
    { group: "AI", items: "LLM integration, prompt engineering, caching" },
  ],

  education: [
    { title: "BCA, KMM College of Arts and Science", when: "Thrikkakara, 2019 to 2022" },
  ],
};

export type Site = typeof site;
