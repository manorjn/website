/* Single source of truth for the scripted portfolio agent.
   Each intent: keywords to match, the fake tool calls to print, and the answer (HTML allowed). */
window.PROFILE = {
  name: "Manoranjan Kumar",
  email: "manoranjankumar8051@gmail.com",
  github: "https://github.com/manorjn",
  resume: "https://drive.google.com/file/d/1acPUaBuZSNQNHzZwx_LSoozFQymQoCoi/view",
  linkedin: "https://www.linkedin.com/in/manoranjan01",

  boot: {
    prompt: "summarize manoranjan for a hiring manager",
    tools: [
      ["read_file", "resume.pdf", "1 page · 4 roles · 5 projects"],
      ["query_metrics", "production", "oilex: ~500 stations · crm: ~1,000 leads/day"],
      ["list_stack", "--top", "typescript, hono, nestjs, next.js, postgres, docker, terraform"],
    ],
    answer:
      "Full-stack TypeScript developer, 4+ years. Currently building <b>Oilex</b>, a fuel-station ERP used by ~500 stations, and a real-estate CRM ingesting ~1,000 leads a day. Owns the whole path: schema → API → web/mobile/desktop → Docker → Terraform → Cloudflare/AWS.",
    outro: "type <b>help</b> or pick a question below.",
  },

  intents: [
    {
      id: "help",
      keys: ["help", "commands", "menu"],
      tools: [],
      answer:
        "try: <b>whoami</b> · <b>experience</b> · <b>projects</b> · <b>oilex</b> · <b>crm</b> · <b>pos</b> · <b>stack</b> · <b>devops</b> · <b>education</b> · <b>hire</b> · <b>contact</b> · <b>resume</b> · <b>clear</b><br>or just ask in plain words — I match keywords locally, no LLM involved.",
    },
    {
      id: "whoami",
      keys: ["whoami", "who are you", "who is", "about you", "summary", "introduce", "yourself", "what do you build", "what do you do"],
      tools: [["read_file", "profile.json", "ok"]],
      answer:
        "Manoranjan Kumar — full-stack developer at MMI Softwares. I build business systems in TypeScript: ERPs, CRMs, e-commerce backends and offline-first POS apps, and I deploy them myself with Docker, Terraform, Cloudflare and AWS.",
    },
    {
      id: "experience",
      keys: ["experience", "work", "job", "career", "companies", "history", "years"],
      tools: [["git_log", "--career", "4 entries"]],
      answer:
        "<b>2026–now</b> MMI Softwares — Oilex ERP, Real Estate CRM, Docker + Terraform<br><b>2024–26</b> OCB Cakes — API, web, mobile, admin, desktop POS on AWS<br><b>2024</b> GrowYT — NestJS/Next.js apps, RBAC &amp; auth<br><b>2022–23</b> Landmine Soft — car rental platform, tradeline platform<br>→ <a href='#work'>full run log</a>",
    },
    {
      id: "projects",
      keys: ["projects", "portfolio", "built", "ls", "artifacts", "work samples"],
      tools: [["ls", "./projects", "5 items"]],
      answer:
        "oilex/ · real-estate-crm/ · onlinecakebhejo/ · ocb-pos/ · shrimp-digital-card/<br>ask about any of them, e.g. <b>tell me about the pos</b>. → <a href='#projects'>see cards</a>",
    },
    {
      id: "oilex",
      keys: ["oilex", "erp", "petrol", "fuel", "station"],
      tools: [["open", "projects/oilex", "hono · next.js · shadcn/ui"], ["query_metrics", "oilex", "~500 stations onboarded"]],
      answer:
        "Oilex is a petrol-station management ERP onboarded by <b>~500 fuel stations</b>. Built with Hono + Next.js + TypeScript, Tailwind and shadcn/ui; shipped as three Docker images (API, web, DB), infrastructure in Terraform, deployed on Cloudflare.",
    },
    {
      id: "crm",
      keys: ["crm", "real estate", "leads", "lead", "sales", "pipeline"],
      tools: [["open", "projects/real-estate-crm", "ok"], ["query_metrics", "crm.leads", "~1,000 / day"]],
      answer:
        "A real-estate CRM that automatically captures <b>~1,000 leads per day</b> from multiple social platforms and pushes them through the sales pipeline — no manual copy-paste between ad dashboards and the sales team.",
    },
    {
      id: "pos",
      keys: ["pos", "electron", "desktop", "offline", "billing", "sqlite"],
      tools: [["open", "projects/ocb-pos", "electron · vite · sqlite · prisma"]],
      answer:
        "OCB POS is an Electron desktop billing app that keeps working with no internet: local SQLite via Prisma, sync when connectivity returns, real-time notifications over Socket.IO and locked-down IPC between main and renderer.",
    },
    {
      id: "ecommerce",
      keys: ["cake", "ecommerce", "e-commerce", "onlinecakebhejo", "razorpay", "payment", "shop"],
      tools: [["fetch", "onlinecakebhejo.com", "200 OK"]],
      answer:
        "<a href='https://onlinecakebhejo.com' rel='noopener'>onlinecakebhejo.com</a> — web + mobile ordering and delivery. I built the Node/Express + PostgreSQL backend with JWT and AES-256, Razorpay payments, and media on S3 behind CloudFront.",
    },
    {
      id: "sdc",
      keys: ["shrimp", "sdc", "agri", "lead the team", "team lead", "leadership", "led"],
      tools: [["open", "projects/shrimp-digital-card", "nestjs · next.js · prisma"]],
      answer:
        "Shrimp Digital Card tracks farmers' ponds, manages loans and gives supply-chain traceability. I led the dev team there — task breakdown, assignments and milestone coordination.",
    },
    {
      id: "stack",
      keys: ["stack", "skills", "tech", "languages", "framework", "typescript", "react", "next", "node", "nestjs", "hono"],
      tools: [["cat", "skills.yaml", "6 groups"]],
      answer:
        "<b>lang</b> TypeScript, JavaScript, SQL<br><b>backend</b> Node.js, Hono, NestJS, Express, Socket.IO, Prisma<br><b>frontend</b> Next.js, React, React Native, Tailwind, shadcn/ui, Electron, Vite<br><b>data</b> PostgreSQL, MongoDB, SQLite<br><b>cloud</b> Cloudflare, AWS (EC2, S3, CloudFront), Docker, Terraform",
    },
    {
      id: "devops",
      keys: ["devops", "docker", "terraform", "cloud", "aws", "cloudflare", "deploy", "infra", "infrastructure"],
      tools: [["terraform", "plan", "no changes. infrastructure up-to-date."]],
      answer:
        "I deploy what I build: Docker images for API/web/DB, infrastructure as code in Terraform, apps on Cloudflare, and earlier production on AWS EC2 + S3 + CloudFront with Cloudflare DNS/CDN.",
    },
    {
      id: "education",
      keys: ["education", "degree", "college", "university", "mca", "bca", "kiit", "study"],
      tools: [["read_file", "education.md", "2 entries"]],
      answer: "MCA, KIIT University (2024, GPA 8.19) · BCA, University of Technology, Jaipur (2022, GPA 7.23).",
    },
    {
      id: "hire",
      keys: ["hire", "why", "strength", "value", "fit", "available", "open to"],
      tools: [["evaluate", "candidate", "3 signals"]],
      answer:
        "1. <b>Production scale</b> — software running ~500 fuel stations and ~1,000 leads/day.<br>2. <b>End-to-end ownership</b> — API, web, mobile, desktop and the infra underneath.<br>3. <b>Offline &amp; payments experience</b> — the unglamorous parts that break real businesses.<br>Open to full-stack roles → <b>contact</b>",
    },
    {
      id: "contact",
      keys: ["contact", "email", "reach", "mail", "linkedin", "github", "talk", "connect"],
      tools: [],
      answer:
        "email <a href='mailto:manoranjankumar8051@gmail.com'>manoranjankumar8051@gmail.com</a><br>github <a href='https://github.com/manorjn' rel='me'>manorjn</a> · linkedin <a href='https://www.linkedin.com/in/manoranjan01' rel='me'>manoranjan01</a>",
    },
    {
      id: "resume",
      keys: ["resume", "cv", "pdf", "download"],
      tools: [["read_file", "resume (google drive)", "ok"]],
      answer: "<a href='https://drive.google.com/file/d/1acPUaBuZSNQNHzZwx_LSoozFQymQoCoi/view' target='_blank' rel='noopener'>open resume (PDF, Google Drive)</a> · or the agent-friendly <a href='./resume.md'>resume.md</a>",
    },
    {
      id: "agent",
      keys: ["llm", "ai", "gpt", "claude", "real agent", "are you real", "chatgpt", "model"],
      tools: [],
      answer:
        "Honest answer: I'm a scripted agent — keyword matching over local data, no model, no API key, nothing leaves your browser. Agents reading this site should use <a href='./llms.txt'>/llms.txt</a>.",
    },
  ],

  fallback:
    "No match for that locally. Try <b>help</b>, or ask about oilex, crm, pos, stack, devops or experience.",
};
