export const profile = {
  name: "Vassu Nandan",
  tagline: "Building AI tools and visual work that make complex things feel obvious.",
  // TODO: set these to your real city / IANA timezone (drives the live hero clock)
  location: "Remote",
  timezone: "UTC",
  email: "vasunandan26@gmail.com",
  bio: "I'm an engineer and self-taught designer who spends most days somewhere between a notebook full of experiments and a design file. I care about AI that's actually useful — not flashy for its own sake — and about explaining it in a way that doesn't require a PhD. Outside of that, I'm a detail freak: always asking why, always shipping something small every week.",
  socials: [
    { label: "GitHub", href: "https://github.com/" },
    { label: "LinkedIn", href: "https://linkedin.com/" },
    { label: "Email", href: "mailto:vasunandan26@gmail.com" },
  ],
};

/** Procedural art mode used for each project's dithered cover. */
export type ArtMode = "orb" | "waves" | "grid" | "tunnel" | "flow";

export type Project = {
  slug: string;
  title: string;
  category: "AI" | "Creative";
  year: string;
  summary: string;
  problem: string;
  approach: string;
  outcome: string;
  stack: string[];
  demoUrl?: string;
  githubUrl?: string;
  coverColor: string;
  art: ArtMode;
  seed: number;
};

export const aiProjects: Project[] = [
  {
    slug: "notebook-copilot",
    title: "Notebook Copilot",
    category: "AI",
    year: "2026",
    summary: "An LLM-powered pair programmer that lives inside Jupyter and explains its own diffs.",
    problem:
      "Data scientists lose flow switching between notebooks and chat windows to ask an LLM for help, and generated code is rarely explained in context.",
    approach:
      "Built a JupyterLab extension that streams model suggestions directly into cells, with an inline rationale panel powered by a retrieval layer over the notebook's own execution history.",
    outcome:
      "Cut average debugging time in a 40-person pilot by ~30%; adopted internally as a default extension.",
    stack: ["Python", "Claude API", "JupyterLab Extension API", "FastAPI"],
    demoUrl: "#",
    githubUrl: "#",
    coverColor: "from-zinc-800 to-zinc-950",
    art: "orb",
    seed: 1017,
  },
  {
    slug: "signal-sift",
    title: "Signal Sift",
    category: "AI",
    year: "2025",
    summary: "A retrieval-augmented research agent that turns messy PDFs into a queryable knowledge base.",
    problem: "Research teams accumulate hundreds of PDFs with no fast way to ask cross-document questions.",
    approach:
      "Pipeline for OCR + chunking + embedding, paired with an agent that plans multi-hop queries and cites its sources inline.",
    outcome: "Deployed for a 12-person research team; reduced literature-review time from days to hours.",
    stack: ["TypeScript", "Next.js", "Vector DB", "Claude API"],
    demoUrl: "#",
    githubUrl: "#",
    coverColor: "from-stone-700 to-stone-950",
    art: "waves",
    seed: 4421,
  },
  {
    slug: "gesture-canvas",
    title: "Gesture Canvas",
    category: "AI",
    year: "2025",
    summary: "A computer-vision sketch tool that turns hand gestures into generative art in real time.",
    problem: "Wanted an approachable way to introduce non-technical friends to generative AI without a prompt box.",
    approach:
      "On-device hand-tracking model drives parameters into a real-time diffusion-adjacent shader pipeline, rendered in the browser.",
    outcome: "Shown at a local art + tech meetup to 150+ attendees; open-sourced with 300+ stars.",
    stack: ["Python", "MediaPipe", "WebGL", "PyTorch"],
    demoUrl: "#",
    githubUrl: "#",
    coverColor: "from-neutral-800 to-neutral-950",
    art: "flow",
    seed: 7788,
  },
  {
    slug: "tone-mirror",
    title: "Tone Mirror",
    category: "AI",
    year: "2024",
    summary: "A writing assistant that rewrites drafts in your own voice, learned from past writing samples.",
    problem: "Generic AI writing tools flatten personal voice into the same bland tone for everyone.",
    approach:
      "Fine-tuned a lightweight style-transfer layer on a user's writing samples, used as a rewriting pass on top of a base LLM.",
    outcome: "Used daily by a private beta of 25 writers; 4.8/5 average satisfaction rating.",
    stack: ["Python", "PyTorch", "Claude API", "Supabase"],
    demoUrl: "#",
    githubUrl: "#",
    coverColor: "from-slate-800 to-slate-950",
    art: "tunnel",
    seed: 2903,
  },
];

export const creativeWorks: Project[] = [
  {
    slug: "quiet-cities",
    title: "Quiet Cities",
    category: "Creative",
    year: "2026",
    summary: "A photo series documenting empty urban spaces at dawn across five cities.",
    problem: "",
    approach: "Shot entirely on film over eight months of early-morning walks.",
    outcome: "Exhibited in a small gallery show; featured in a local photography zine.",
    stack: ["35mm Film", "Photography"],
    coverColor: "from-amber-800 to-amber-950",
    art: "grid",
    seed: 5150,
  },
  {
    slug: "type-specimen-01",
    title: "Type Specimen No. 01",
    category: "Creative",
    year: "2025",
    summary: "A self-initiated variable typeface exploring the tension between geometric and humanist forms.",
    problem: "",
    approach: "Designed and hinted entirely in Glyphs, with a companion interactive specimen site.",
    outcome: "Released as a free variable font; used in three indie web projects so far.",
    stack: ["Glyphs", "Type Design", "Next.js"],
    coverColor: "from-rose-900 to-rose-950",
    art: "waves",
    seed: 8362,
  },
  {
    slug: "field-notes-zine",
    title: "Field Notes Zine",
    category: "Creative",
    year: "2024",
    summary: "A quarterly self-published zine mixing essays on AI ethics with hand-drawn illustration.",
    problem: "",
    approach: "Written, illustrated, and risograph-printed in small batches of 50.",
    outcome: "Six issues published; distributed at two indie bookstores.",
    stack: ["Illustration", "Risograph", "Writing"],
    coverColor: "from-emerald-900 to-emerald-950",
    art: "orb",
    seed: 6041,
  },
];

export const experience = [
  { role: "Co-Founder", org: "Virtuo One — AI Automation & Workflow Agency", period: "2025 — Present" },
  { role: "Co-Founder", org: "Zyvo — Marketing & Media Agency", period: "2025" },
  { role: "Product Management, Agentic & Gen AI", org: "BITSOM", period: "2024" },
  { role: "CA Intermediate", org: "Chartered Accountancy", period: "2023" },
];

export const skills = [
  "Python",
  "TypeScript",
  "PyTorch",
  "Claude / OpenAI APIs",
  "React / Next.js",
  "Vector Databases",
  "Figma",
  "Prompt Engineering",
];

export const qa = [
  {
    q: "What makes a good AI product, in your opinion?",
    a: "One that disappears into the workflow instead of demanding a new one. If people have to think about the AI, it's usually a sign the product isn't done yet.",
  },
  {
    q: "What do you do when you're not building?",
    a: "Shooting film photography, reading way too many research papers I'll never finish, and slowly learning to make pasta from scratch.",
  },
  {
    q: "A skill vs. a talent — what's something that came naturally to you?",
    a: "Pattern-spotting in messy data. I can usually tell something's off in a dataset before I can explain why.",
  },
  {
    q: "What's something you're currently exploring?",
    a: "Small on-device models — how much you can do with a few hundred megabytes if you're clever about it.",
  },
  {
    q: "What keeps you up at night?",
    a: "Making sure the things I ship are actually useful to the person on the other end, not just impressive in a demo.",
  },
];

export const nowItems = [
  "Building fintech AI workflows that automate financial systems",
  "Studying machine learning and agentic local workflows",
  "Testing agentic AI tools on a daily basis",
];
