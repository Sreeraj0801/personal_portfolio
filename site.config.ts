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
  // Linked as "Phone" at the top of About, printed in full on the résumé. Leave "" to hide it.
  phone: "+91 89213 63308",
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
    "I’m Sreeraj, a software engineer in Kerala, India with 3+ years of experience, who loves tracking down the real issue behind a problem and designing the solution around it.",

  experience: [
    {
      title: "Software Engineer",
      org: "Zero Pixels",
      when: "2023 to present",
      points: [
        "**Internal Developer Platform (IDP):** ==sole developer==; took the first phase from wireframes to a working application.",
        "**Portal Plus (SBT):** frontend developer on a !!scan-based trading app!! for mid-size and enterprise retail customers.",
        "**Data insights service:** a Node.js endpoint that serves insights data using Druid queries.",
        "**Authorisation layer:** built access rules in ::Rego:: for policies across the frontend and backend apps, plus the endpoints that support them.",
        "**Data cleansing for Master Data Management:** an LLM-based service in Python that cleans product and company data for supporting Master Data Management. Enhanced the enrichment service’s suggestion accuracy ((from 30% to over 75%))",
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
