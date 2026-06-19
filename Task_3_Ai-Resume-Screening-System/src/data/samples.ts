export interface SampleTemplate {
  name: string;
  role: string;
  resume: string;
  jobDescription: string;
}

export const SAMPLES: SampleTemplate[] = [
  {
    name: "Senior React Engineer (Strong Match)",
    role: "Senior Frontend Engineer",
    resume: `ALEX RIVERA - SENIOR FRONTEND DEVELOPER
San Francisco, CA | alex.rivera@email.com | 555-0192 | github.com/arivera

SUMMARY
Passionate Frontend Engineer with 6+ years of expertise in building, scaling, and optimizing high-performance responsive web applications. Specialized in React, modern State Management (Zustand, Redux), TypeScript, and Tailwind CSS. Proven track record of improving web performance metrics and leading feature teams.

EXPERIENCE
Senior Frontend Engineer | TechSpire Inc. | Oct 2022 - Present
* Re-engineered core customer dashboard using React 18, TypeScript, and Tailwind CSS, improving load speed by 42% and raising Lighthouse performance score to 98.
* Designed and built reusable design system components, accelerating modular development speed by 35% across 4 engineering departments.
* Led a cross-functional team of 5 engineers to deliver a real-time analytics panel using WebSockets and Recharts.
* Mentored 3 junior developers and conducted weekly technical code reviews.

Frontend Developer | LeapFlow | Jan 2020 - Sep 2022
* Built and optimized high-traffic SaaS workflows, consuming RESTful APIs and securing cross-browser compatibility.
* Authored clean, maintainable TypeScript types, eliminating 90% of runtime undefined exceptions.
* Standardized Jest/React Testing Library protocols, increasing test coverage from 40% to 85%.

SKILLS
* Frontend: React, TypeScript, JavaScript (ES6+), HTML5, CSS3, Tailwind CSS, Next.js, Redux Toolkit, Zustand
* Build & Tools: Vite, Webpack, npm, Git, GitHub Actions, Docker, Jest, Cypress, ESLint
* Workflow: Agile/Scrum, Jira, CI/CD, responsive design, Figma
`,
    jobDescription: `Position: Senior Frontend Engineer (React/TypeScript)
Location: Remote UTC-8
Type: Full-time

ABOUT THE ROLE:
We are looking for a Senior Frontend Engineer to own the architecture and feature development of our core SaaS web client. You will turn UI/UX designs into pixel-perfect, highly responsive, and accessible interactive applications.

REQUIRED TECHNICAL QUALIFICATIONS:
* 5+ years of professional software development experience.
* Excellent mastery of React is mandatory.
* Solid experience with TypeScript and modern static analysis toolchains.
* Proficiency in rapid styling using Tailwind CSS.
* Familiarity with build tooling like Vite.
* Experience setting up clean automated test suites using Jest or Vitest and testing-library.

ADDITIONAL SKILLS & PLATFORMS:
* Good understanding of UI performance metrics (LPO, FID, CLS).
* Strategic experience with State Management (Redux or Zustand).
* Comfortable running in Git and agile workflows.
* Strong written and verbal collaboration skills.
`
  },
  {
    name: "Generalist Dev trying for Lead Rust Architect (Moderate Gap)",
    role: "Lead Systems Architect (Rust/Go)",
    resume: `JORDAN KATE
jordan.k@email.com | 555-3810 | Seattle, WA | linkedin.com/in/jordan-k

SUMMARY
Versatile Software Engineer with 5 years of experience specializing in node.js backend APIs, cloud migrations, and full-stack applications. Enthusiastic self-starter who recently completed an intensive course on systems design and Rust programming. Eager to transition to infrastructure-level programming.

EXPERIENCE
Software Engineer | CloudSymphony | Jul 2021 - Present
* Developed and optimized microservices on Node.js/Express, deployed inside AWS ECS Fargate containers.
* Managed relational databases using PostgreSQL and Drizzle ORM, drafting clean migrations.
* Successfully built a prototype batch process in Go, speeding up daily data reports by 15%.
* Implemented client dashboards in React and Tailwind for tracking cloud billing metrics.

Junior Developer | ByteCraft | Jun 2019 - Jun 2021
* Built back-end endpoints in Python/Django and maintained legacy database integrations.
* Wrote clean documentation, configured simple CI/CD actions in GitHub, and fixed cross-browser CSS bugs.

SKILLS & TRAINING
* Languages: JavaScript, Python, Go, SQL, HTML/CSS, Rust (Basic/Academic)
* Frameworks: Express.js, Django, React, Tailwind CSS
* Infrastructure: AWS (S3, ECS, RDS), Docker, Git, CI/CD pipeline basics, PostgreSQL
`,
    jobDescription: `Position: Lead Systems Architect (Rust & Infrastructure)
Location: On-site Seattle, WA

ROLE OVERVIEW:
We are seeking an experienced Systems Engineer to act as our Lead Architect for high-frequency low-latency distributed pipeline components. You will draft critical infrastructure systems primarily using Rust.

MINIMUM REQUIREMENTS:
* 7+ years of software design experience.
* 3+ years of production experience writing professional Rust code.
* Strong knowledge of CPU/Memory profiling, lock-free data structures, gRPC protocols, and concurrency models.
* Experience leading architecture decisions and mentoring core staff developers.
* Deep knowledge of low-level networking, Linux internals, and high-performance Postgres optimizations.
`
  },
  {
    name: "Marketing Lead applying for Product Manager (Soft Skills Overlap)",
    role: "Technical Product Manager",
    resume: `SAMANTHA CHEN
sam.chen@email.com | 555-8889 | Austin, TX

SUMMARY
Dynamic and metrics-driven Growth Marketing Manager with 4+ years of cross-functional experience translating customer research into brand campaigns. Adept at user persona creation, behavioral data analysis, and product positioning. Seeking to transition into a customer-centric Product Manager role.

EXPERIENCE
Growth Marketing Lead | ScaleLaunch | Aug 2021 - Present
* Spearheaded user behavior research and drafted actionable buyer persona roadmaps, growing signup rates by 60%.
* Collaborated daily with Product and Design teams to optimize user onboarding activation funnels, reducing early bounce rate by 18%.
* Owned campaign budgets, mapped product marketing launch strategy, and presented quarterly performance reports directly to C-suite.
* Created interactive dashboards using Tableu and Amplitude to visualize user journey clicks.

Marketing Coordinator | PixelQuest | May 2019 - Jul 2021
* Wrote engaging content, analyzed user survey responses, and coordinated cross-channel digital marketing schedules.

SKILLS
* Strategy: User Research, Visual Communication, A/B Testing, User Journey Mapping, Agile Coordination, Product Positioning
* Tools: Amplitude, Google Analytics, Figma, Jira, Slack, Salesforce, Excel, SQL (Basic queries)
`,
    jobDescription: `Position: Technical Product Manager
Company: Apex Analytics

KEY RESPONSIBILITIES:
* Own the lifecycle of analytics-driven products from ideation, user research, wireframing, to developer execution.
* Write detailed technical product specifications, user stories, and feature requirements.
* Work collaboratively with Engineering, DevOps, and Data Science to coordinate bi-weekly sprints in Jira.
* Leverage product analytics (Amplitude, SQL) to identify activation bottlenecks.

REQUIREMENTS:
* 4+ years of product management or related technical lifecycle management experience.
* Solid capability to participate in system architecture discussions; background in software workflows or computer science basics is preferred.
* Strong proficiency in data analysis, drafting feature specifications, and agile/scrum methodologies.
`
  }
];
