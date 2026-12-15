import type {
  AchievementEntry,
  EducationEntry,
  ExperienceEntry,
  Invitation,
  PortfolioFont,
  PortfolioSection,
  PortfolioTemplate,
  PortfolioTheme,
  Project,
  ProjectCategory,
  ProjectVisualKind,
  Report,
  Student,
} from "../types";
import { slugify } from "../utils/format";

export const PORTFOLIO_SECTIONS: PortfolioSection[] = [
  { id: "sec-hero", type: "hero", label: "Hero", visible: true },
  { id: "sec-about", type: "about", label: "About", visible: true },
  { id: "sec-skills", type: "skills", label: "Skills & interests", visible: true },
  { id: "sec-projects", type: "projects", label: "Selected projects", visible: true },
  { id: "sec-experience", type: "experience", label: "Experience", visible: true },
  { id: "sec-achievements", type: "achievements", label: "Achievements", visible: true },
  { id: "sec-contact", type: "contact", label: "Contact", visible: true },
];

export function createTheme(
  template: PortfolioTemplate,
  background: string,
  text: string,
  accent: string,
  font: PortfolioFont,
  heading: string,
  intro: string,
): PortfolioTheme {
  return {
    template,
    background,
    text,
    accent,
    font,
    heading,
    intro,
    sections: PORTFOLIO_SECTIONS.map((section) => ({ ...section })),
  };
}

const schoolEducation = (username: string): EducationEntry[] => [
  {
    id: `${username}-edu-1`,
    school: "SMK Negeri 9 Bekasi",
    program: "Sistem Informasi Jaringan & Aplikasi (SIJA)",
    period: "2023 — 2026",
    description:
      "Project-based learning across software development, networking, databases, and digital product design.",
  },
  {
    id: `${username}-edu-2`,
    school: "SIJA Digital Lab",
    program: "Peer mentorship & studio practice",
    period: "2024 — 2026",
    description: "Collaborative studio where each cohort builds and critiques real digital products.",
  },
];

const experience = (
  username: string,
  role: string,
  organization: string,
  period: string,
  description: string,
): ExperienceEntry[] => [
  {
    id: `${username}-exp-1`,
    role,
    organization,
    period,
    description,
  },
];

const achievements = (
  username: string,
  items: Array<[string, string, string]>,
): AchievementEntry[] =>
  items.map(([title, organization, date], index) => ({
    id: `${username}-ach-${index + 1}`,
    title,
    description: `${title} — recognised by ${organization}.`,
    date: /^\d{4}$/.test(date) ? `${date}-05-01` : date,
    organization,
  }));

const seedStudents: Student[] = [
  {
    id: "stu-01",
    username: "alya-putri",
    name: "Alya Putri Ramadhani",
    className: "X SIJA 1",
    cohort: "8th Generation · 2026",
    tagline: "Designing calm interfaces for busy people.",
    bio: "I am a product designer and frontend tinkerer who cares about clarity, rhythm, and the small details that make a screen feel human. Most of my work starts with a conversation and a very messy notebook.",
    avatar:
      "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=720&q=80",
    areasOfInterest: ["UI/UX Design"],
    skills: ["Figma", "Design systems", "React", "User research", "Framer"],
    interests: ["Editorial design", "Accessibility", "Type", "Coffee brewing"],
    location: "Bekasi, Indonesia",
    email: "alya.putri@student.smkn9bekasi.sch.id",
    socials: [
      { label: "Instagram", url: "https://instagram.com" },
      { label: "LinkedIn", url: "https://linkedin.com" },
      { label: "GitHub", url: "https://github.com" },
    ],
    education: schoolEducation("alya-putri"),
    experience: experience(
      "alya-putri",
      "Lead Product Designer",
      "Nusa · School Capstone",
      "2025 — 2026",
      "Led the product direction and design system for a school operations platform used by three departments.",
    ),
    achievements: achievements("alya-putri", [
      ["Top 10 — National Student Design Sprint", "Kemendikbudristek", "2025"],
      ["Best Interface — SIJA Showcase", "SMK Negeri 9 Bekasi", "2025"],
    ]),
    featuredProjectIds: ["prj-01", "prj-03"],
    published: true,
    verified: true,
    theme: createTheme(
      "editorial",
      "#F5F3EE",
      "#1D1D1B",
      "#526BFF",
      "serif",
      "Interfaces with a point of view.",
      "Alya is a product designer focused on clear systems, thoughtful interaction, and interfaces that feel effortless. She works between research, visual design, and frontend.",
    ),
  },
  {
    id: "stu-02",
    username: "bagas-pratama",
    name: "Bagas Pratama",
    className: "X SIJA 1",
    cohort: "8th Generation · 2026",
    tagline: "Shipping dependable software, one small release at a time.",
    bio: "Full-stack developer with a soft spot for clean APIs and fast interfaces. I like turning ambiguous problems into simple, well-tested systems that people can actually use.",
    avatar:
      "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=720&q=80",
    areasOfInterest: ["Web Development"],
    skills: ["TypeScript", "React", "Node.js", "PostgreSQL", "Testing"],
    interests: ["Open source", "Developer tools", "Basketball"],
    location: "Bekasi, Indonesia",
    email: "bagas.pratama@student.smkn9bekasi.sch.id",
    socials: [
      { label: "GitHub", url: "https://github.com" },
      { label: "LinkedIn", url: "https://linkedin.com" },
    ],
    education: schoolEducation("bagas-pratama"),
    experience: experience(
      "bagas-pratama",
      "Frontend Engineer",
      "Nusa · School Capstone",
      "2025 — 2026",
      "Built the scheduling and reporting modules, and set up the shared component library used across the platform.",
    ),
    achievements: achievements("bagas-pratama", [
      ["1st Place — Web Application Competition", "SMK Negeri 9 Bekasi", "2025"],
      ["Certified Junior Web Developer", "BNSP", "2024"],
    ]),
    featuredProjectIds: ["prj-01", "prj-08"],
    published: true,
    verified: true,
    theme: createTheme(
      "minimal",
      "#FCFCFA",
      "#151515",
      "#2563EB",
      "sans",
      "Software should feel obvious.",
      "Bagas builds web products with a focus on reliability and performance. He enjoys the unglamorous parts: data modelling, edge cases, and documentation.",
    ),
  },
  {
    id: "stu-03",
    username: "citra-lestari",
    name: "Citra Lestari",
    className: "X SIJA 2",
    cohort: "8th Generation · 2026",
    tagline: "Building mobile products for people who live offline.",
    bio: "Mobile developer and design generalist. I am interested in products that work in low-connectivity places, and in making technology feel less intimidating for first-time users.",
    avatar:
      "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=720&q=80",
    areasOfInterest: ["Mobile Applications"],
    skills: ["Flutter", "Dart", "Firebase", "Offline-first", "Figma"],
    interests: ["Rural tech", "Illustration", "Badminton"],
    location: "Bekasi, Indonesia",
    email: "citra.lestari@student.smkn9bekasi.sch.id",
    socials: [
      { label: "Instagram", url: "https://instagram.com" },
      { label: "GitHub", url: "https://github.com" },
    ],
    education: schoolEducation("citra-lestari"),
    experience: experience(
      "citra-lestari",
      "Mobile Developer",
      "TaniLink · Student Incubator",
      "2025 — 2026",
      "Developed an offline-first marketplace app and ran field tests with two farming communities in West Java.",
    ),
    achievements: achievements("citra-lestari", [
      ["Finalist — Mobile App Innovation", "Telkom University", "2025"],
      ["Best Field Research", "SIJA Digital Lab", "2025"],
    ]),
    featuredProjectIds: ["prj-02", "prj-07"],
    published: true,
    verified: true,
    theme: createTheme(
      "bold",
      "#0F1B16",
      "#F3F6EE",
      "#4ADE80",
      "sans",
      "Make it work. Then make it matter.",
      "Citra designs and ships mobile experiences for real constraints: unreliable networks, small screens, and first-time smartphone users.",
    ),
  },
  {
    id: "stu-04",
    username: "dimas-arya",
    name: "Dimas Arya Saputra",
    className: "X SIJA 2",
    cohort: "8th Generation · 2026",
    tagline: "Keeping networks quiet, visible, and resilient.",
    bio: "Network engineer in training. I spend my time in routers, monitoring dashboards, and packet captures, trying to make invisible infrastructure easier to understand.",
    avatar:
      "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=720&q=80",
    areasOfInterest: ["Networking"],
    skills: ["Cisco", "MikroTik", "Linux", "Network security", "Wireshark"],
    interests: ["Homelab", "Infrastructure", "Running"],
    location: "Bekasi, Indonesia",
    email: "dimas.arya@student.smkn9bekasi.sch.id",
    socials: [
      { label: "LinkedIn", url: "https://linkedin.com" },
      { label: "GitHub", url: "https://github.com" },
    ],
    education: schoolEducation("dimas-arya"),
    experience: experience(
      "dimas-arya",
      "Network Administrator",
      "SMK Negeri 9 Bekasi — IT Unit",
      "2024 — 2026",
      "Maintains the campus lab network and mentors juniors on routing, switching, and network documentation.",
    ),
    achievements: achievements("dimas-arya", [
      ["1st Place — LKS Networking", "Kota Bekasi", "2025"],
      ["CCNA — Introduction to Networks", "Cisco Networking Academy", "2024"],
    ]),
    featuredProjectIds: ["prj-04"],
    published: true,
    verified: true,
    theme: createTheme(
      "minimal",
      "#0A1020",
      "#E8ECF8",
      "#38BDF8",
      "mono",
      "Infrastructure deserves good design.",
      "Dimas turns network telemetry into readable, actionable dashboards. His work sits between networking, systems, and interface design.",
    ),
  },
  {
    id: "stu-05",
    username: "elsa-nuraini",
    name: "Elsa Nuraini",
    className: "X 2",
    cohort: "8th Generation · 2026",
    tagline: "Motion, image, and stories that move at 24 frames.",
    bio: "Multimedia designer and editor. I like constructing mood through rhythm — in film, motion graphics, and the occasional experimental title sequence.",
    avatar:
      "https://images.unsplash.com/photo-1531123897727-8f129e1688ce?auto=format&fit=crop&w=720&q=80",
    areasOfInterest: ["Multimedia"],
    skills: ["After Effects", "Premiere Pro", "Blender", "Figma", "Sound design"],
    interests: ["Cinema", "Photography", "Creative writing"],
    location: "Bekasi, Indonesia",
    email: "elsa.nuraini@student.smkn9bekasi.sch.id",
    socials: [
      { label: "Instagram", url: "https://instagram.com" },
      { label: "Behance", url: "https://behance.net" },
    ],
    education: schoolEducation("elsa-nuraini"),
    experience: experience(
      "elsa-nuraini",
      "Motion Designer",
      "Ruang Gerak · Short Film",
      "2025 — 2026",
      "Created the motion identity, title sequence, and edit for a student short film screened at the city arts festival.",
    ),
    achievements: achievements("elsa-nuraini", [
      ["Best Short Film — Student Category", "Bekasi Film Festival", "2025"],
      ["Finalist — Motion Design Award", "SIJA Creative Week", "2024"],
    ]),
    featuredProjectIds: ["prj-06", "prj-09"],
    published: true,
    verified: true,
    theme: createTheme(
      "editorial",
      "#F3EEE6",
      "#201A17",
      "#E8442E",
      "serif",
      "Stories live in the cuts.",
      "Elsa works across film, motion, and image-making. She is drawn to stories about place, memory, and the people who make a city feel like home.",
    ),
  },
  {
    id: "stu-06",
    username: "fajar-hidayat",
    name: "Fajar Hidayat",
    className: "X SIJA 1",
    cohort: "8th Generation · 2026",
    tagline: "Making messy data useful and legible.",
    bio: "Database and data visualization enthusiast. I enjoy schema design, clean queries, and the moment a spreadsheet finally becomes a clear decision.",
    avatar:
      "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=720&q=80",
    areasOfInterest: ["Database Systems"],
    skills: ["MySQL", "PostgreSQL", "Python", "Power BI", "Data modelling"],
    interests: ["Civic data", "Chess", "Data journalism"],
    location: "Bekasi, Indonesia",
    email: "fajar.hidayat@student.smkn9bekasi.sch.id",
    socials: [
      { label: "GitHub", url: "https://github.com" },
      { label: "LinkedIn", url: "https://linkedin.com" },
    ],
    education: schoolEducation("fajar-hidayat"),
    experience: experience(
      "fajar-hidayat",
      "Data Engineer",
      "Arsip · School Archive",
      "2025 — 2026",
      "Designed the relational model and ETL pipeline for a searchable 40-year school archive.",
    ),
    achievements: achievements("fajar-hidayat", [
      ["2nd Place — Data Analytics Challenge", "Universitas Bina Nusantara", "2025"],
      ["Oracle Database Foundations", "Oracle Academy", "2024"],
    ]),
    featuredProjectIds: ["prj-05"],
    published: true,
    verified: true,
    theme: createTheme(
      "minimal",
      "#F8F7F2",
      "#20211D",
      "#7C3AED",
      "sans",
      "Data is a design material.",
      "Fajar builds databases and visualizations that help people ask better questions. He is especially interested in civic and education data.",
    ),
  },
  {
    id: "stu-07",
    username: "gita-maharani",
    name: "Gita Maharani",
    className: "X SIJA 2",
    cohort: "8th Generation · 2026",
    tagline: "Frontend craft for slow, considered reading.",
    bio: "Frontend developer interested in editorial web experiences, typography on the screen, and the small performance choices that make a site feel instant.",
    avatar:
      "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=720&q=80",
    areasOfInterest: ["Web Development"],
    skills: ["Next.js", "Tailwind CSS", "Supabase", "Accessibility", "GSAP"],
    interests: ["Editorial design", "Poetry", "Web performance"],
    location: "Bekasi, Indonesia",
    email: "gita.maharani@student.smkn9bekasi.sch.id",
    socials: [
      { label: "GitHub", url: "https://github.com" },
      { label: "Instagram", url: "https://instagram.com" },
    ],
    education: schoolEducation("gita-maharani"),
    experience: experience(
      "gita-maharani",
      "Frontend Developer",
      "Pulang · Artisan Stories",
      "2025 — 2026",
      "Built a slow-reading editorial site for local craftspeople, with custom scroll interactions and a lightweight image pipeline.",
    ),
    achievements: achievements("gita-maharani", [
      ["Honorable Mention — Web Design", "SIJA Creative Week", "2025"],
      ["Meta Front-End Developer", "Coursera", "2024"],
    ]),
    featuredProjectIds: ["prj-08", "prj-01"],
    published: true,
    verified: true,
    theme: createTheme(
      "editorial",
      "#F6F1E7",
      "#23201B",
      "#B45309",
      "serif",
      "Websites you want to read slowly.",
      "Gita is a frontend developer with an editorial sensibility. Her work pairs strong typography with careful, lightweight engineering.",
    ),
  },
  {
    id: "stu-08",
    username: "hafiz-rizky",
    name: "Hafiz Rizky",
    className: "X 2",
    cohort: "8th Generation · 2026",
    tagline: "Research first. Pixels second.",
    bio: "Product designer focused on research and systems thinking. I like interviewing people, mapping messy flows, and then making the smallest possible intervention.",
    avatar:
      "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&w=720&q=80",
    areasOfInterest: ["UI/UX Design"],
    skills: ["User research", "Figma", "Prototyping", "Usability testing", "Maze"],
    interests: ["Behavioral design", "Public transport", "Skateboarding"],
    location: "Bekasi, Indonesia",
    email: "hafiz.rizky@student.smkn9bekasi.sch.id",
    socials: [
      { label: "LinkedIn", url: "https://linkedin.com" },
      { label: "Behance", url: "https://behance.net" },
    ],
    education: schoolEducation("hafiz-rizky"),
    experience: experience(
      "hafiz-rizky",
      "UX Researcher",
      "Kelas Kreatif · Learning Platform",
      "2025 — 2026",
      "Ran interviews and usability tests with 24 students and teachers, translating findings into the product's information architecture.",
    ),
    achievements: achievements("hafiz-rizky", [
      ["Best Research Presentation", "SIJA Showcase", "2025"],
      ["Google UX Design Certificate", "Coursera", "2024"],
    ]),
    featuredProjectIds: ["prj-03"],
    published: true,
    verified: true,
    theme: createTheme(
      "bold",
      "#1B1B1F",
      "#F7F2E9",
      "#F97316",
      "sans",
      "Start with the conversation.",
      "Hafiz is a UX researcher and designer who believes good products begin with listening. He works comfortably between fieldwork and high-fidelity prototypes.",
    ),
  },
  {
    id: "stu-09",
    username: "intan-permata",
    name: "Intan Permata",
    className: "X SIJA 2",
    cohort: "8th Generation · 2026",
    tagline: "Native mobile experiences with a human touch.",
    bio: "Android developer and UI enthusiast. I enjoy building small, focused apps that solve a specific problem well, especially around everyday school life.",
    avatar:
      "https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=720&q=80",
    areasOfInterest: ["Mobile Applications"],
    skills: ["Kotlin", "Jetpack Compose", "Firebase", "Material 3", "REST APIs"],
    interests: ["Android", "Product design", "Cycling"],
    location: "Bekasi, Indonesia",
    email: "intan.permata@student.smkn9bekasi.sch.id",
    socials: [
      { label: "GitHub", url: "https://github.com" },
      { label: "Instagram", url: "https://instagram.com" },
    ],
    education: schoolEducation("intan-permata"),
    experience: experience(
      "intan-permata",
      "Android Developer",
      "Kantin · Cashless Canteen",
      "2025 — 2026",
      "Built the student-facing Android app and integrated QR payments with the school canteen system.",
    ),
    achievements: achievements("intan-permata", [
      ["Top 5 — Android Student Challenge", "Google Indonesia", "2025"],
      ["Best Capstone Demo", "SIJA Digital Lab", "2025"],
    ]),
    featuredProjectIds: ["prj-07", "prj-02"],
    published: true,
    verified: true,
    theme: createTheme(
      "minimal",
      "#FFF9F2",
      "#241C15",
      "#EA580C",
      "sans",
      "Small apps. Real problems.",
      "Intan builds native Android products with careful attention to motion, accessibility, and the realities of daily use.",
    ),
  },
  {
    id: "stu-10",
    username: "jovan-aditya",
    name: "Jovan Aditya",
    className: "X SIJA 2",
    cohort: "8th Generation · 2026",
    tagline: "Curious about packets, protocols, and the spaces between.",
    bio: "Network security learner. I like understanding how systems fail, documenting what I find, and building tools that make infrastructure safer and easier to operate.",
    avatar:
      "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=720&q=80",
    areasOfInterest: ["Networking"],
    skills: ["Linux", "Python", "Wireshark", "Firewalls", "Nmap"],
    interests: ["CTF", "Network security", "Sci-fi"],
    location: "Bekasi, Indonesia",
    email: "jovan.aditya@student.smkn9bekasi.sch.id",
    socials: [
      { label: "GitHub", url: "https://github.com" },
      { label: "LinkedIn", url: "https://linkedin.com" },
    ],
    education: schoolEducation("jovan-aditya"),
    experience: experience(
      "jovan-aditya",
      "Security Analyst (Student)",
      "NetLab · School Network",
      "2025 — 2026",
      "Built alerting rules and threat documentation for the campus lab network, and led a student CTF team.",
    ),
    achievements: achievements("jovan-aditya", [
      ["3rd Place — Capture The Flag", "Cyber Security Competition", "2025"],
      ["Junior Network Administrator", "BNSP", "2024"],
    ]),
    featuredProjectIds: ["prj-04"],
    published: true,
    verified: true,
    theme: createTheme(
      "bold",
      "#0B1220",
      "#E7ECF6",
      "#22D3EE",
      "mono",
      "Understand the system. Then protect it.",
      "Jovan is a networking and security student who enjoys making invisible systems observable, documented, and resilient.",
    ),
  },
  {
    id: "stu-11",
    username: "keysha-anindita",
    name: "Keysha Anindita",
    className: "X 2",
    cohort: "8th Generation · 2026",
    tagline: "Light, color, and the quiet moments in between.",
    bio: "Photographer and visual storyteller. My work explores everyday spaces in Bekasi — markets, corridors, rooftops, and the people who pass through them.",
    avatar:
      "https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=720&q=80",
    areasOfInterest: ["Multimedia"],
    skills: ["Photography", "Lightroom", "Premiere Pro", "Color grading", "Direction"],
    interests: ["Documentary", "Architecture", "Film photography"],
    location: "Bekasi, Indonesia",
    email: "keysha.anindita@student.smkn9bekasi.sch.id",
    socials: [
      { label: "Instagram", url: "https://instagram.com" },
      { label: "Behance", url: "https://behance.net" },
    ],
    education: schoolEducation("keysha-anindita"),
    experience: experience(
      "keysha-anindita",
      "Photographer & Editor",
      "Ruang Gerak · Short Film",
      "2025 — 2026",
      "Shot and graded the film's location photography, developing a warm, documentary-inspired visual language.",
    ),
    achievements: achievements("keysha-anindita", [
      ["People's Choice — Photo Essay", "Bekasi Youth Arts", "2025"],
      ["Selected — Student Photo Exhibition", "Galeri Kota Bekasi", "2024"],
    ]),
    featuredProjectIds: ["prj-06", "prj-09"],
    published: false,
    verified: true,
    theme: createTheme(
      "editorial",
      "#EFE9DE",
      "#251F19",
      "#9A3412",
      "serif",
      "A city, seen slowly.",
      "Keysha is a photographer and visual storyteller documenting the ordinary textures of Bekasi and the people who shape them.",
    ),
  },
  {
    id: "stu-12",
    username: "luthfi-rahman",
    name: "Luthfi Rahman",
    className: "X SIJA 1",
    cohort: "8th Generation · 2026",
    tagline: "Interactive stories for the browser.",
    bio: "Creative developer working with animation and real-time graphics. I like the challenge of making a website feel like a place rather than a page.",
    avatar:
      "https://images.unsplash.com/photo-1527980965255-d3b416303d12?auto=format&fit=crop&w=720&q=80",
    areasOfInterest: ["Web Development"],
    skills: ["Vue", "GSAP", "Three.js", "WebGL", "Creative coding"],
    interests: ["Generative art", "Music production", "Typography"],
    location: "Bekasi, Indonesia",
    email: "luthfi.rahman@student.smkn9bekasi.sch.id",
    socials: [
      { label: "GitHub", url: "https://github.com" },
      { label: "Instagram", url: "https://instagram.com" },
    ],
    education: schoolEducation("luthfi-rahman"),
    experience: experience(
      "luthfi-rahman",
      "Creative Developer",
      "Sinyal · School Radio",
      "2025 — 2026",
      "Created the station's interactive web player and motion identity, including a live audio visualizer.",
    ),
    achievements: achievements("luthfi-rahman", [
      ["Best Interactive Experience", "SIJA Creative Week", "2025"],
      ["Awwwards Young Jury Mention", "Awwwards", "2025"],
    ]),
    featuredProjectIds: ["prj-09", "prj-08"],
    published: true,
    verified: true,
    theme: createTheme(
      "bold",
      "#111014",
      "#F4F1F7",
      "#A78BFA",
      "sans",
      "The web can be a place.",
      "Luthfi is a creative developer building expressive, motion-led web experiences with a focus on performance and accessibility.",
    ),
  },
  {
    id: "stu-13",
    username: "maura-safira",
    name: "Maura Safira",
    className: "X 2",
    cohort: "8th Generation · 2026",
    tagline: "Turning records into stories people can navigate.",
    bio: "Data and information systems student. I like building the quiet infrastructure that helps organizations remember, find, and understand what they know.",
    avatar:
      "https://images.unsplash.com/photo-1488426862026-3ee34a7d66df?auto=format&fit=crop&w=720&q=80",
    areasOfInterest: ["Database Systems"],
    skills: ["SQL", "MySQL", "Power BI", "ETL", "Information architecture"],
    interests: ["Archives", "Libraries", "Civic tech"],
    location: "Bekasi, Indonesia",
    email: "maura.safira@student.smkn9bekasi.sch.id",
    socials: [
      { label: "LinkedIn", url: "https://linkedin.com" },
      { label: "GitHub", url: "https://github.com" },
    ],
    education: schoolEducation("maura-safira"),
    experience: experience(
      "maura-safira",
      "Data Analyst",
      "Arsip · School Archive",
      "2025 — 2026",
      "Cleaned and structured four decades of school records, and designed the archive's search taxonomy.",
    ),
    achievements: achievements("maura-safira", [
      ["Best Data Story", "Bekasi Data Festival", "2025"],
      ["Microsoft Power BI Fundamentals", "Microsoft Learn", "2024"],
    ]),
    featuredProjectIds: ["prj-05"],
    published: true,
    verified: true,
    theme: createTheme(
      "minimal",
      "#F7F5F0",
      "#1E1F1B",
      "#0F766E",
      "sans",
      "Memory needs structure.",
      "Maura works with archives, taxonomies, and data products. She is interested in how institutions remember and share what they know.",
    ),
  },
  {
    id: "stu-14",
    username: "naufal-akbar",
    name: "Naufal Akbar",
    className: "X SIJA 1",
    cohort: "8th Generation · 2026",
    tagline: "Cross-platform apps with a focus on the details.",
    bio: "React Native developer. I enjoy building fast, accessible mobile experiences and the shared architecture that lets a small team move quickly.",
    avatar:
      "https://images.unsplash.com/photo-1521119989659-a83eee488004?auto=format&fit=crop&w=720&q=80",
    areasOfInterest: ["Mobile Applications"],
    skills: ["React Native", "Expo", "TypeScript", "Reanimated", "REST APIs"],
    interests: ["Mobile performance", "Design engineering", "Football"],
    location: "Bekasi, Indonesia",
    email: "naufal.akbar@student.smkn9bekasi.sch.id",
    socials: [
      { label: "GitHub", url: "https://github.com" },
      { label: "LinkedIn", url: "https://linkedin.com" },
    ],
    education: schoolEducation("naufal-akbar"),
    experience: experience(
      "naufal-akbar",
      "Mobile Developer",
      "TaniLink & Kantin",
      "2025 — 2026",
      "Shipped two React Native products, owning navigation, offline caching, and the shared design primitives.",
    ),
    achievements: achievements("naufal-akbar", [
      ["Top 10 — National Mobile Hackathon", "Dicoding", "2025"],
      ["Expo Certified Developer", "Expo", "2025"],
    ]),
    featuredProjectIds: ["prj-02", "prj-07"],
    published: true,
    verified: true,
    theme: createTheme(
      "minimal",
      "#F4F8F5",
      "#142018",
      "#15803D",
      "sans",
      "Details are the product.",
      "Naufal builds cross-platform mobile apps with an eye for motion and the small interactions that make software feel considered.",
    ),
  },
  {
    id: "stu-15",
    username: "orlin-tasya",
    name: "Orlin Tasya",
    className: "X 2",
    cohort: "8th Generation · 2026",
    tagline: "Brand systems with a hand-made edge.",
    bio: "Brand and visual designer. I am interested in how small organizations find a voice that feels like them, without looking like everyone else.",
    avatar:
      "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=crop&w=720&q=80",
    areasOfInterest: ["UI/UX Design"],
    skills: ["Branding", "Illustration", "Figma", "Typography", "Art direction"],
    interests: ["Print", "Local culture", "Ceramics"],
    location: "Bekasi, Indonesia",
    email: "orlin.tasya@student.smkn9bekasi.sch.id",
    socials: [
      { label: "Behance", url: "https://behance.net" },
      { label: "Instagram", url: "https://instagram.com" },
    ],
    education: schoolEducation("orlin-tasya"),
    experience: experience(
      "orlin-tasya",
      "Brand Designer",
      "Kelas Kreatif & Pulang",
      "2025 — 2026",
      "Developed the visual identities, illustration systems, and print collateral for two student-led platforms.",
    ),
    achievements: achievements("orlin-tasya", [
      ["Gold — Student Brand Identity", "Bekasi Design Awards", "2025"],
      ["Featured — Young Indonesian Designers", "Designboom", "2024"],
    ]),
    featuredProjectIds: ["prj-03", "prj-08"],
    published: true,
    verified: true,
    theme: createTheme(
      "editorial",
      "#FBF2E9",
      "#261C16",
      "#C2410C",
      "serif",
      "Make it feel like you.",
      "Orlin is a brand designer working across identity, illustration, and art direction. She helps small teams sound and look like themselves.",
    ),
  },
  {
    id: "stu-16",
    username: "raka-wijaya",
    name: "Raka Wijaya",
    className: "X SIJA 2",
    cohort: "8th Generation · 2026",
    tagline: "Connecting physical spaces to the web.",
    bio: "IoT and networking student. I like building bridges between hardware and interfaces — sensors, dashboards, and the occasional blinking LED.",
    avatar:
      "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=720&q=80",
    areasOfInterest: ["Networking"],
    skills: ["ESP32", "MQTT", "Node.js", "Networking", "IoT"],
    interests: ["Smart cities", "Hardware", "Photography"],
    location: "Bekasi, Indonesia",
    email: "raka.wijaya@student.smkn9bekasi.sch.id",
    socials: [
      { label: "GitHub", url: "https://github.com" },
      { label: "LinkedIn", url: "https://linkedin.com" },
    ],
    education: schoolEducation("raka-wijaya"),
    experience: experience(
      "raka-wijaya",
      "IoT Developer",
      "NetLab · School Network",
      "2025 — 2026",
      "Built a campus sensor network and the realtime dashboard that monitors lab temperature, power, and connectivity.",
    ),
    achievements: achievements("raka-wijaya", [
      ["Finalist — IoT Innovation Challenge", "Politeknik Negeri Jakarta", "2025"],
      ["MikroTik Certified Network Associate", "MikroTik", "2024"],
    ]),
    featuredProjectIds: ["prj-04"],
    published: true,
    verified: true,
    theme: createTheme(
      "minimal",
      "#F3F6F8",
      "#14212A",
      "#0891B2",
      "mono",
      "Physical meets digital.",
      "Raka works at the intersection of networking, embedded systems, and the web. He enjoys making physical environments legible through data.",
    ),
  },
];

const seedProjects: Project[] = [
  {
    id: "prj-01",
    slug: "nusa-school-operations",
    title: "Nusa",
    category: "Web Development",
    excerpt:
      "A calmer operations platform for school teams — attendance, scheduling, and reporting in one considered workspace.",
    description:
      "Nusa is a school operations platform built for the messy reality of daily campus life. It brings attendance, class scheduling, and reporting into a single interface designed for teachers who have about thirty seconds between lessons. The product was shaped by interviews with twelve teachers and three administrative staff.",
    tech: ["React", "TypeScript", "Supabase", "Tailwind CSS"],
    creatorIds: ["stu-01", "stu-02", "stu-07"],
    teamName: "Nusa Studio",
    year: "2026",
    role: "Product design & frontend",
    timeline: "4 months · Jan — Apr 2026",
    contribution:
      "Alya led product direction and the interface system, Bagas owned the scheduling and reporting modules, and Gita built the editorial dashboard and performance layer. Together they ran three rounds of usability testing with teachers.",
    links: [
      { label: "Live prototype", url: "https://example.com" },
      { label: "Case study", url: "https://example.com" },
    ],
    featured: true,
    accent: "#526BFF",
    visual: "dashboard",
    gallery: ["dashboard", "brand", "mobile"],
    status: "published",
    updatedAt: "2026-05-02",
  },
  {
    id: "prj-02",
    slug: "tanilink",
    title: "TaniLink",
    category: "Mobile Applications",
    excerpt:
      "An offline-first marketplace that connects smallholder farmers to nearby buyers — even when the signal drops.",
    description:
      "TaniLink helps farmers list harvests and find buyers within a 30-kilometre radius, with an offline-first mobile app that syncs when a connection returns. The team spent two weekends in the field, observing how listings, pricing, and trust actually work outside the app.",
    tech: ["Flutter", "Firebase", "Offline sync", "Figma"],
    creatorIds: ["stu-03", "stu-09", "stu-14"],
    teamName: "TaniLink",
    year: "2026",
    role: "Mobile product team",
    timeline: "5 months · Dec 2025 — Apr 2026",
    contribution:
      "Citra led research and the Flutter build, Intan designed the Android payment flow, and Naufal built the shared offline data layer and motion system.",
    links: [{ label: "Project deck", url: "https://example.com" }],
    featured: true,
    accent: "#15803D",
    visual: "mobile",
    gallery: ["mobile", "brand", "dashboard"],
    status: "published",
    updatedAt: "2026-04-18",
  },
  {
    id: "prj-03",
    slug: "kelas-kreatif",
    title: "Kelas Kreatif",
    category: "UI/UX Design",
    excerpt:
      "A learning platform and brand system that gives creative subjects the same seriousness as exam subjects.",
    description:
      "Kelas Kreatif is a concept learning platform for creative electives, built around portfolios instead of grades. The project covers research, information architecture, a full identity, and a high-fidelity prototype tested with 24 students and four teachers.",
    tech: ["Figma", "Maze", "Design system", "Brand identity"],
    creatorIds: ["stu-01", "stu-08", "stu-15"],
    teamName: "Kelas Kreatif",
    year: "2025",
    role: "Research, product design, brand",
    timeline: "3 months · Aug — Oct 2025",
    contribution:
      "Hafiz led interviews and usability testing, Alya designed the product system and prototype, and Orlin developed the visual identity and illustration language.",
    links: [{ label: "Prototype", url: "https://example.com" }],
    featured: true,
    accent: "#E8442E",
    visual: "brand",
    gallery: ["brand", "dashboard", "mobile"],
    status: "published",
    updatedAt: "2025-10-22",
  },
  {
    id: "prj-04",
    slug: "netlab",
    title: "NetLab",
    category: "Networking",
    excerpt:
      "A real-time monitoring layer for the school's lab network, built to make infrastructure visible and teachable.",
    description:
      "NetLab collects telemetry from the campus lab network and turns it into a readable monitoring interface for students and staff. It includes device health, bandwidth trends, and an alert feed that doubles as a teaching tool for junior networking students.",
    tech: ["MikroTik", "Node.js", "MQTT", "Recharts"],
    creatorIds: ["stu-04", "stu-10", "stu-16"],
    teamName: "NetLab Collective",
    year: "2026",
    role: "Network engineering & interface",
    timeline: "4 months · Feb — May 2026",
    contribution:
      "Dimas designed the network topology and monitoring rules, Jovan built the alerting and security documentation, and Raka developed the sensor bridge and realtime dashboard.",
    links: [{ label: "System notes", url: "https://example.com" }],
    featured: true,
    accent: "#0891B2",
    visual: "network",
    gallery: ["network", "database", "dashboard"],
    status: "published",
    updatedAt: "2026-05-10",
  },
  {
    id: "prj-05",
    slug: "arsip",
    title: "Arsip",
    category: "Database Systems",
    excerpt:
      "A searchable digital archive for forty years of school records, photographs, and student work.",
    description:
      "Arsip is a digital archive project that pulls four decades of school records into one searchable, permission-aware system. The work involved data cleaning, taxonomy design, a relational schema, and a simple public reading interface.",
    tech: ["PostgreSQL", "Python", "ETL", "Power BI"],
    creatorIds: ["stu-06", "stu-13"],
    year: "2025",
    role: "Data engineering & information architecture",
    timeline: "3 months · Sep — Dec 2025",
    contribution:
      "Fajar designed the relational model and ETL pipeline, while Maura led records cleanup, taxonomy design, and the public search experience.",
    links: [{ label: "Data model", url: "https://example.com" }],
    featured: false,
    accent: "#7C3AED",
    visual: "database",
    gallery: ["database", "dashboard", "brand"],
    status: "published",
    updatedAt: "2025-12-08",
  },
  {
    id: "prj-06",
    slug: "ruang-gerak",
    title: "Ruang Gerak",
    category: "Multimedia",
    excerpt:
      "A short film and motion identity about the small public spaces that hold a city together.",
    description:
      "Ruang Gerak is an eight-minute documentary short about three public spaces in Bekasi and the people who inhabit them. The project includes the film, a title sequence, a poster system, and a small photo essay published alongside the screening.",
    tech: ["Premiere Pro", "After Effects", "DaVinci Resolve", "Photography"],
    creatorIds: ["stu-05", "stu-11"],
    year: "2025",
    role: "Direction, edit, photography",
    timeline: "4 months · Jun — Sep 2025",
    contribution:
      "Elsa directed, edited, and designed the motion identity; Keysha shot and color-graded the film and developed the accompanying photo essay.",
    links: [{ label: "Watch the film", url: "https://example.com" }],
    featured: false,
    accent: "#D97706",
    visual: "film",
    gallery: ["film", "brand", "film"],
    status: "published",
    updatedAt: "2025-09-30",
  },
  {
    id: "prj-07",
    slug: "kantin",
    title: "Kantin",
    category: "Mobile Applications",
    excerpt:
      "A cashless canteen app that shortens queues and gives students a clear view of what they spend.",
    description:
      "Kantin is a cashless canteen system with a student app, a vendor dashboard, and QR-based payments. The pilot ran for six weeks in the school canteen and reduced average queue time by roughly 40 percent.",
    tech: ["Kotlin", "Jetpack Compose", "React Native", "Firebase"],
    creatorIds: ["stu-09", "stu-14"],
    year: "2025",
    role: "Mobile engineering",
    timeline: "3 months · Mar — Jun 2025",
    contribution:
      "Intan built the native Android app and payment flow, while Naufal developed the cross-platform vendor dashboard and shared API client.",
    links: [{ label: "Pilot report", url: "https://example.com" }],
    featured: false,
    accent: "#EA580C",
    visual: "mobile",
    gallery: ["mobile", "dashboard", "network"],
    status: "published",
    updatedAt: "2025-06-21",
  },
  {
    id: "prj-08",
    slug: "pulang",
    title: "Pulang",
    category: "Web Development",
    excerpt:
      "An editorial home for local artisans — slow stories, good photography, and a shop that gets out of the way.",
    description:
      "Pulang is a slow-reading editorial site profiling six craftspeople in Bekasi. The site combines long-form stories, process photography, and a small catalogue, with a strong emphasis on typography, image loading, and accessibility.",
    tech: ["Next.js", "Tailwind CSS", "Sanity", "GSAP"],
    creatorIds: ["stu-07", "stu-12", "stu-15"],
    year: "2025",
    role: "Design & development",
    timeline: "4 months · Jul — Oct 2025",
    contribution:
      "Gita led the frontend build and editorial system, Luthfi created the scroll interactions and audio ambience, and Orlin designed the identity and photography direction.",
    links: [{ label: "Visit site", url: "https://example.com" }],
    featured: false,
    accent: "#B45309",
    visual: "brand",
    gallery: ["brand", "film", "dashboard"],
    status: "published",
    updatedAt: "2025-10-14",
  },
  {
    id: "prj-09",
    slug: "sinyal",
    title: "Sinyal",
    category: "Multimedia",
    excerpt:
      "A live school radio experience with a browser player, visual identity, and a home for student-made audio.",
    description:
      "Sinyal is the school's student-run radio station, rebuilt as a digital product. The project includes a live web player, an audio visualizer, a show archive, and a motion identity used across the station's social channels.",
    tech: ["Vue", "Web Audio API", "GSAP", "After Effects"],
    creatorIds: ["stu-12", "stu-05", "stu-11"],
    year: "2026",
    role: "Creative development & motion",
    timeline: "3 months · Jan — Mar 2026",
    contribution:
      "Luthfi built the live player and audio visualizer, Elsa designed the motion identity and show packaging, and Keysha produced the station's photographic direction.",
    links: [{ label: "Listen live", url: "https://example.com" }],
    featured: false,
    accent: "#A78BFA",
    visual: "film",
    gallery: ["film", "brand", "dashboard"],
    status: "published",
    updatedAt: "2026-03-12",
  },
];

const generatedNames = [
  "Aditya Nugraha",
  "Bunga Safitri",
  "Cakra Wijaya",
  "Dinda Puspita",
  "Eko Saputra",
  "Farah Nabila",
  "Gilang Ramadhan",
  "Hana Zahira",
  "Ilham Maulana",
  "Jasmine Aulia",
  "Kevin Santoso",
  "Laila Kusuma",
  "Made Bayu",
  "Nadia Rahma",
  "Oscar Pratama",
  "Putri Anjani",
  "Qori Amalia",
  "Rizky Firmansyah",
  "Salsabila Putri",
  "Tegar Mahendra",
  "Ulfa Khoirunnisa",
  "Vino Alfarizi",
  "Wulan Sari",
  "Xena Aurelia",
  "Yoga Prasetyo",
  "Zahra Amelia",
  "Ardi Kurniawan",
  "Bella Anggraini",
  "Candra Setiawan",
  "Dewi Lestari",
  "Evan Hakim",
  "Fina Marlina",
  "Galih Saputra",
  "Hilda Nurfadilah",
  "Irfan Fadillah",
  "Jihan Aisyah",
  "Kaisar Aditya",
  "Luna Kirana",
  "Mikael Sitorus",
  "Nabila Syafira",
  "Omar Fauzan",
  "Prasetya Aji",
  "Queen Arsya",
  "Rafi Alfarizi",
  "Sabrina Putri",
  "Taufik Hidayat",
  "Umi Kalsum",
  "Vira Anindya",
  "Wisnu Aji",
  "Yulia Rahmawati",
  "Zaki Mubarak",
  "Anisa Fitriani",
  "Bima Arya",
  "Clara Wijaya",
  "Daffa Ramadhan",
  "Elang Samudra",
  "Fika Ramadhani",
  "Ghani Akbar",
  "Hesti Wulandari",
  "Ivan Kurnia",
  "Juwita Sari",
  "Krisna Bayu",
  "Larasati Dewi",
  "Miko Pratama",
];

const categoryOrder: ProjectCategory[] = [
  "Web Development",
  "Mobile Applications",
  "UI/UX Design",
  "Networking",
  "Database Systems",
  "Multimedia",
];

const categorySkills: Record<ProjectCategory, string[]> = {
  "Web Development": [
    "React",
    "TypeScript",
    "Node.js",
    "Tailwind CSS",
    "Next.js",
    "PostgreSQL",
    "Laravel",
    "REST APIs",
  ],
  "Mobile Applications": [
    "Flutter",
    "Kotlin",
    "Jetpack Compose",
    "Firebase",
    "React Native",
    "Offline sync",
    "Figma",
    "Swift",
  ],
  "UI/UX Design": [
    "Figma",
    "Design systems",
    "User research",
    "Prototyping",
    "Accessibility",
    "Illustrator",
    "Motion design",
    "Maze",
  ],
  Networking: [
    "Cisco",
    "MikroTik",
    "Linux",
    "Wireshark",
    "Network security",
    "MQTT",
    "VLAN",
    "Python",
  ],
  "Database Systems": [
    "PostgreSQL",
    "MySQL",
    "Python",
    "Power BI",
    "ETL",
    "Data modelling",
    "SQL Server",
    "Looker Studio",
  ],
  Multimedia: [
    "Premiere Pro",
    "After Effects",
    "Blender",
    "DaVinci Resolve",
    "Photography",
    "Motion design",
    "Figma",
    "Sound design",
  ],
};

const categoryTaglines: Record<ProjectCategory, string[]> = {
  "Web Development": [
    "Building fast, accessible products for everyday school life.",
    "Turning small workflows into dependable web tools.",
    "Frontend craft with a soft spot for clean data.",
    "Shipping practical software, one release at a time.",
  ],
  "Mobile Applications": [
    "Mobile products for places with unreliable signal.",
    "Designing small screens that feel effortless.",
    "Building apps for real routines, not demo day.",
    "Making everyday tasks lighter on a phone.",
  ],
  "UI/UX Design": [
    "Designing calm interfaces for complicated tasks.",
    "Research first, then the pixels.",
    "Making public services feel human.",
    "Turning messy flows into clear journeys.",
  ],
  Networking: [
    "Making invisible infrastructure visible.",
    "Keeping school networks quiet and resilient.",
    "Connecting rooms, devices, and people.",
    "Network diagrams that actually explain something.",
  ],
  "Database Systems": [
    "Turning messy records into useful answers.",
    "Schemas, queries, and dashboards with purpose.",
    "Making data legible to the people who need it.",
    "Careful data work for real decisions.",
  ],
  Multimedia: [
    "Stories told in frames, sound, and light.",
    "Documenting the city one frame at a time.",
    "Motion design with a documentary instinct.",
    "Images that make people stop scrolling.",
  ],
};

const categoryBios: Record<ProjectCategory, string> = {
  "Web Development":
    "I build web products that are fast, accessible, and calm to use. I care about the unglamorous parts: structure, loading states, and code that another student can pick up.",
  "Mobile Applications":
    "I design and build mobile experiences for real constraints: small screens, weak connections, and people who need an answer quickly.",
  "UI/UX Design":
    "I am a product designer interested in research, clarity, and the small interaction details that make a tool feel trustworthy.",
  Networking:
    "I work with networks, servers, and monitoring tools. My favourite part is turning invisible infrastructure into something a classmate can understand.",
  "Database Systems":
    "I work with databases, pipelines, and reporting. I like the moment when a complicated question becomes a simple, readable answer.",
  Multimedia:
    "I work across film, photography, and motion. I am interested in how a place feels, and how editing can make that feeling travel.",
};

const categoryRoles: Record<ProjectCategory, string> = {
  "Web Development": "Frontend Developer",
  "Mobile Applications": "Mobile Developer",
  "UI/UX Design": "Product Designer",
  Networking: "Network Engineer",
  "Database Systems": "Data Engineer",
  Multimedia: "Multimedia Designer",
};

const categoryExperience: Record<ProjectCategory, string> = {
  "Web Development":
    "Built and maintained student web products, from interface components to deployment and documentation.",
  "Mobile Applications":
    "Developed mobile features, tested them with classmates, and documented the interaction patterns for the studio.",
  "UI/UX Design":
    "Ran research sessions, mapped flows, and turned findings into prototypes that the team could build against.",
  Networking:
    "Maintained lab connectivity, documented the topology, and built monitoring views for junior students.",
  "Database Systems":
    "Designed schemas, cleaned source data, and built dashboards used in studio reviews.",
  Multimedia:
    "Produced, shot, and edited student films and campaign assets for school and community events.",
};

const categoryAchievements: Record<ProjectCategory, string> = {
  "Web Development": "Best Web Product — SIJA Showcase",
  "Mobile Applications": "Finalist — Student Mobile Challenge",
  "UI/UX Design": "Best Interface — SIJA Creative Week",
  Networking: "Top 5 — Networking Sprint",
  "Database Systems": "Data Storytelling Award",
  Multimedia: "Official Selection — Student Film Night",
};

const categoryExcerpts: Record<ProjectCategory, string> = {
  "Web Development":
    "A web product that turns a messy daily workflow into something a first-time visitor can understand in a minute.",
  "Mobile Applications":
    "A mobile-first product built for real constraints: small screens, weak connections, and people in a hurry.",
  "UI/UX Design":
    "A product design study covering research, information architecture, and a tested high-fidelity prototype.",
  Networking:
    "A network and infrastructure project that makes an invisible system visible, measurable, and easier to teach.",
  "Database Systems":
    "A data project built around clean schemas, careful migration, and dashboards that answer real questions.",
  Multimedia:
    "A visual story told through image, motion, and sound, designed for screens and public screenings.",
};

const categoryVisuals: Record<ProjectCategory, ProjectVisualKind> = {
  "Web Development": "dashboard",
  "Mobile Applications": "mobile",
  "UI/UX Design": "brand",
  Networking: "network",
  "Database Systems": "database",
  Multimedia: "film",
};

const categoryAccents: Record<ProjectCategory, string> = {
  "Web Development": "#526BFF",
  "Mobile Applications": "#15803D",
  "UI/UX Design": "#E8442E",
  Networking: "#0891B2",
  "Database Systems": "#7C3AED",
  Multimedia: "#B45309",
};

const projectTitles: Record<ProjectCategory, string[]> = {
  "Web Development": [
    "Ruang Belajar",
    "Warung Digital",
    "Peta Sekolah",
    "Jejak Baca",
    "Kerja Bareng",
    "Nota",
    "Kelas Terbuka",
    "Buku Tamu",
    "Laporan Kita",
    "Toko Lokal",
    "Jadwal Studio",
    "Arsip Kelas",
  ],
  "Mobile Applications": [
    "Simpan",
    "Saku",
    "Halte",
    "Bensin",
    "Obat Kita",
    "Panen",
    "Jalan Pulang",
    "Kantin Sehat",
    "Teman Tuli",
    "Resep Ibu",
    "Lapor Jalan",
    "Dompet Siswa",
  ],
  "UI/UX Design": [
    "Tenang",
    "Rupa",
    "Baca Rasa",
    "Sela",
    "Titik Temu",
    "Halaman",
    "Suara",
    "Rancang",
    "Pulang Sebentar",
    "Sekolah Ramah",
    "Kartu Kenal",
    "Ruang Tunggu",
  ],
  Networking: [
    "Jaringan Kampung",
    "Sinyal Lab",
    "Lab Putar",
    "Paket Cepat",
    "Titik Akses",
    "Rute",
    "Menara",
    "Kabel",
    "Peta Sinyal",
    "Jaga Jaringan",
    "Sekolah Online",
    "Frekuensi",
  ],
  "Database Systems": [
    "Data Kelas",
    "Catatan Buku",
    "Indeks",
    "Riwayat",
    "Peta Data",
    "Rekap",
    "Perpustakaan",
    "Sensus Kecil",
    "Jejak Alumni",
    "Data Pangan",
    "Gudang",
    "Tabel",
  ],
  Multimedia: [
    "Potret Bekasi",
    "Lampu Kota",
    "Derau",
    "Ritme Pasar",
    "Jendela",
    "Sepeda",
    "Malam Minggu",
    "Sore",
    "Titik Air",
    "Suara Kota",
    "Panggung",
    "Bingkai",
  ],
};

const generatedThemes: Array<{
  template: PortfolioTemplate;
  background: string;
  text: string;
  accent: string;
  font: PortfolioFont;
}> = [
  { template: "editorial", background: "#F5F3EE", text: "#1D1D1B", accent: "#526BFF", font: "serif" },
  { template: "minimal", background: "#FCFCFA", text: "#151515", accent: "#2563EB", font: "sans" },
  { template: "bold", background: "#0F1B16", text: "#F3F6EE", accent: "#4ADE80", font: "sans" },
  { template: "editorial", background: "#F3EEE6", text: "#201A17", accent: "#C2410C", font: "serif" },
  { template: "minimal", background: "#0A1020", text: "#E8ECF8", accent: "#38BDF8", font: "mono" },
  { template: "bold", background: "#1A1225", text: "#F4EDFF", accent: "#C4B5FD", font: "sans" },
  { template: "minimal", background: "#F3F6F8", text: "#14212A", accent: "#0E7490", font: "mono" },
  { template: "editorial", background: "#F8F7F2", text: "#20211D", accent: "#7C3AED", font: "serif" },
];

const studentInterests = [
  "Open source",
  "Accessibility",
  "Editorial design",
  "Photography",
  "Smart cities",
  "Data journalism",
  "Cinema",
  "Type design",
  "Community tech",
  "Running",
  "Chess",
  "Creative writing",
];

const generatedStudents: Student[] = generatedNames.map((name, index) => {
  const category = categoryOrder[index % categoryOrder.length];
  const username = slugify(name);
  const categorySkillSet = categorySkills[category];
  const skillStart = index % (categorySkillSet.length - 4);
  const skills = Array.from(
    { length: 5 },
    (_, offset) => categorySkillSet[(skillStart + offset) % categorySkillSet.length],
  );
  const taglines = categoryTaglines[category];
  const theme = generatedThemes[index % generatedThemes.length];
  const tagline = taglines[index % taglines.length];
  const experienceRole = categoryRoles[category];
  const className = `X SIJA ${(index % 4) + 1}`;

  return {
    id: `stu-${String(index + 17).padStart(2, "0")}`,
    username,
    name,
    className,
    cohort: "8th Generation · 2026",
    tagline,
    bio: categoryBios[category],
    avatar: `https://i.pravatar.cc/480?img=${(index % 70) + 1}`,
    areasOfInterest: [category],
    skills,
    interests: [
      studentInterests[index % studentInterests.length],
      studentInterests[(index + 4) % studentInterests.length],
      studentInterests[(index + 8) % studentInterests.length],
    ],
    location: "Bekasi, Indonesia",
    email: `${username.replace(/-/g, ".")}@student.smkn9bekasi.sch.id`,
    socials: [
      { label: "GitHub", url: "https://github.com" },
      { label: "LinkedIn", url: "https://linkedin.com" },
    ],
    education: schoolEducation(username),
    experience: experience(
      username,
      experienceRole,
      "SIJA Digital Lab",
      index % 3 === 0 ? "2024 — 2026" : "2025 — 2026",
      categoryExperience[category],
    ),
    achievements: achievements(username, [
      [
        categoryAchievements[category],
        "SIJA Creative Week",
        index % 2 === 0 ? "2025" : "2024",
      ],
      ["Studio Practice — Peer Review", "SMK Negeri 9 Bekasi", "2024"],
    ]),
    featuredProjectIds: [`prj-gen-${index + 1}`],
    published: true,
    verified: index % 4 !== 0,
    theme: createTheme(
      theme.template,
      theme.background,
      theme.text,
      theme.accent,
      theme.font,
      tagline,
      categoryBios[category],
    ),
  };
});

const featuredGeneratedIndexes = new Set([0, 11, 27, 43]);

const generatedProjects: Project[] = generatedStudents.map((student, index) => {
  const category = categoryOrder[index % categoryOrder.length];
  const title = projectTitles[category][index % projectTitles[category].length];
  const visual = categoryVisuals[category];

  return {
    id: `prj-gen-${index + 1}`,
    slug: slugify(`${title}-${student.username}`),
    title,
    category,
    excerpt: categoryExcerpts[category],
    description: `${title} is a ${category.toLowerCase()} project by ${student.name}. It started with a small question, moved through research and rapid prototypes, and ended as a tested piece of work grounded in the realities of school and community life.`,
    tech: student.skills.slice(0, 4),
    creatorIds: [student.id],
    year: index % 3 === 0 ? "2025" : "2026",
    role: categoryRoles[category],
    timeline: index % 2 === 0 ? "3 months · Jan — Mar 2026" : "4 months · Aug — Nov 2025",
    contribution: `${student.name} led ${title} from concept to delivery, covering ${categoryRoles[category].toLowerCase()} and documenting the decisions for the studio archive.`,
    links: [{ label: "Project case study", url: "https://example.com" }],
    featured: featuredGeneratedIndexes.has(index),
    accent: categoryAccents[category],
    visual,
    gallery: [visual, index % 2 === 0 ? "dashboard" : "brand", visual],
    status: "published",
    updatedAt: `2026-0${(index % 5) + 1}-${String((index % 27) + 1).padStart(2, "0")}`,
  };
});

export const students: Student[] = [...seedStudents, ...generatedStudents];

export const projects: Project[] = [...seedProjects, ...generatedProjects];

export const invitations: Invitation[] = [
  {
    id: "inv-01",
    code: "SIJA-2026-ALYA",
    email: "alya.putri@student.smkn9bekasi.sch.id",
    status: "used",
    createdAt: "2026-01-08",
    usedBy: "Alya Putri Ramadhani",
  },
  {
    id: "inv-02",
    code: "SIJA-2026-BAGAS",
    email: "bagas.pratama@student.smkn9bekasi.sch.id",
    status: "used",
    createdAt: "2026-01-08",
    usedBy: "Bagas Pratama",
  },
  {
    id: "inv-03",
    code: "SIJA-2026-DEMO1",
    email: "new.student@student.smkn9bekasi.sch.id",
    status: "active",
    createdAt: "2026-05-14",
  },
  {
    id: "inv-04",
    code: "SIJA-2026-DEMO2",
    email: "another.student@student.smkn9bekasi.sch.id",
    status: "active",
    createdAt: "2026-05-14",
  },
  {
    id: "inv-05",
    code: "SIJA-2026-OLD01",
    email: "expired@student.smkn9bekasi.sch.id",
    status: "revoked",
    createdAt: "2025-11-02",
  },
];

export const reports: Report[] = [
  {
    id: "rep-01",
    targetType: "portfolio",
    targetName: "Keysha Anindita",
    targetUrl: "/u/keysha-anindita",
    reason: "Misleading information",
    details: "A project credit listed on the portfolio appears to belong to another student.",
    reporter: "Anonymous visitor",
    createdAt: "2026-05-11T09:24:00.000Z",
    status: "open",
  },
  {
    id: "rep-02",
    targetType: "project",
    targetName: "Sinyal — Live radio",
    targetUrl: "/projects/sinyal",
    reason: "Inappropriate content",
    details: "One of the audio clips in the gallery contains unlicensed music.",
    reporter: "Student report",
    createdAt: "2026-05-09T14:02:00.000Z",
    status: "open",
  },
  {
    id: "rep-03",
    targetType: "portfolio",
    targetName: "Raka Wijaya",
    targetUrl: "/u/raka-wijaya",
    reason: "Broken links",
    details: "The GitHub link points to a repository that no longer exists.",
    reporter: "Anonymous visitor",
    createdAt: "2026-04-28T08:10:00.000Z",
    status: "resolved",
  },
];

export const demoStudent = students[0];

export function getStudentByUsername(username: string): Student | undefined {
  return students.find((student) => student.username === username);
}

export function getStudentsByIds(ids: string[]): Student[] {
  return ids
    .map((id) => students.find((student) => student.id === id))
    .filter((student): student is Student => Boolean(student));
}

export function getProjectsByStudent(studentId: string): Project[] {
  return projects.filter((project) => project.creatorIds.includes(studentId));
}

export function getProjectCreators(project: Project): Student[] {
  return getStudentsByIds(project.creatorIds);
}

export function getFeaturedStudents(): Student[] {
  return students.filter((student) => student.published).slice(0, 4);
}

export function getDefaultStudentRecord(name: string, email: string): Student {
  const username = slugify(name) || `student-${Date.now()}`;
  return {
    id: `stu-${Date.now()}`,
    username,
    name,
    className: "X SIJA",
    cohort: "8th Generation · 2026",
    tagline: "New talent, currently writing their story.",
    bio: "This portfolio was just created. The student can personalise this introduction, add projects, and publish when ready.",
    avatar: "",
    areasOfInterest: ["Web Development"],
    skills: ["HTML", "CSS", "JavaScript"],
    interests: ["Learning", "Collaboration"],
    location: "Bekasi, Indonesia",
    email,
    socials: [],
    education: schoolEducation(username),
    experience: [],
    achievements: [],
    featuredProjectIds: [],
    published: false,
    verified: false,
    theme: createTheme(
      "minimal",
      "#F5F3EE",
      "#1D1D1B",
      "#526BFF",
      "sans",
      "Hello, I am just getting started.",
      "This is a new portfolio on SIJA Nine. The student will add their projects, skills, and story here.",
    ),
  };
}

export const designReference = {
  school: "SMK Negeri 9 Bekasi",
  program: "Sistem Informasi Jaringan & Aplikasi",
  generation: "8th Generation",
  year: "2026",
};
