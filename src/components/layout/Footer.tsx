import { ArrowUpRight, Briefcase, Camera, Code2, Mail } from "lucide-react";
import { Link } from "react-router";
import { BrandMark, SchoolLockup } from "../common/Logo";

const columns = [
  {
    title: "Platform",
    links: [
      { label: "Home", to: "/" },
      { label: "Discover students", to: "/students" },
      { label: "Projects", to: "/projects" },
      { label: "Leaderboard", to: "/leaderboard" },
      { label: "About the platform", to: "/about" },
    ],
  },
  {
    title: "Students",
    links: [
      { label: "Sign in", to: "/login" },
      { label: "Redeem invitation", to: "/register" },
      { label: "Student dashboard", to: "/dashboard" },
      { label: "Portfolio editor", to: "/dashboard/editor" },
    ],
  },
  {
    title: "Programme",
    links: [
      { label: "SMK Negeri 9 Bekasi", to: "/about" },
      { label: "SIJA study programme", to: "/about#programme" },
      { label: "Generation overview", to: "/about#generation" },
      { label: "Contact the team", to: "mailto:hello@sijanine.sch.id" },
    ],
  },
];

export function Footer() {
  return (
    <footer className="grain relative overflow-hidden bg-navy text-canvas">
      <div className="pointer-events-none absolute inset-0 grid-lines-dark opacity-50" />
      <div className="container-wide relative z-10">
        <div className="grid gap-12 border-b border-white/10 py-16 lg:grid-cols-[1.2fr_1.8fr] lg:py-20">
          <div className="max-w-md">
            <div className="flex items-center gap-3">
              <BrandMark tone="dark" />
              <span className="text-lg font-extrabold tracking-[-0.02em]">SIJA NINE</span>
            </div>
            <p className="mt-6 text-[0.95rem] leading-relaxed text-canvas/60">
              The official student portfolio platform of the 8th generation of SIJA at
              SMK Negeri 9 Bekasi. A home for the work, ideas, and talents of our generation.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <a
                href="https://instagram.com"
                target="_blank"
                rel="noreferrer noopener"
                className="grid size-10 place-items-center rounded-full border border-white/15 text-canvas/70 transition hover:border-electric hover:text-electric"
                aria-label="SIJA Nine on Instagram"
              >
                <Camera size={16} />
              </a>
              <a
                href="https://github.com"
                target="_blank"
                rel="noreferrer noopener"
                className="grid size-10 place-items-center rounded-full border border-white/15 text-canvas/70 transition hover:border-electric hover:text-electric"
                aria-label="SIJA Nine on GitHub"
              >
                <Code2 size={16} />
              </a>
              <a
                href="https://linkedin.com"
                target="_blank"
                rel="noreferrer noopener"
                className="grid size-10 place-items-center rounded-full border border-white/15 text-canvas/70 transition hover:border-electric hover:text-electric"
                aria-label="SIJA Nine on LinkedIn"
              >
                <Briefcase size={16} />
              </a>
              <a
                href="mailto:hello@sijanine.sch.id"
                className="grid size-10 place-items-center rounded-full border border-white/15 text-canvas/70 transition hover:border-electric hover:text-electric"
                aria-label="Email SIJA Nine"
              >
                <Mail size={16} />
              </a>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3">
            {columns.map((column) => (
              <div key={column.title}>
                <p className="font-mono text-[0.5625rem] uppercase tracking-[0.18em] text-canvas/35">
                  {column.title}
                </p>
                <ul className="mt-5 space-y-3.5">
                  {column.links.map((link) =>
                    link.to.startsWith("mailto:") ? (
                      <li key={link.label}>
                        <a
                          href={link.to}
                          className="text-[0.8125rem] text-canvas/65 transition hover:text-canvas"
                        >
                          {link.label}
                        </a>
                      </li>
                    ) : (
                      <li key={link.label}>
                        <Link
                          to={link.to}
                          className="text-[0.8125rem] text-canvas/65 transition hover:text-canvas"
                        >
                          {link.label}
                        </Link>
                      </li>
                    ),
                  )}
                </ul>
              </div>
            ))}
          </div>
        </div>

        <div className="flex flex-col gap-8 py-10 md:flex-row md:items-end md:justify-between">
          <div>
            <div className="mb-5 h-px w-16 bg-signal" />
            <SchoolLockup tone="dark" />
            <p className="mt-5 max-w-sm text-xs leading-relaxed text-canvas/40">
              Sistem Informasi Jaringan &amp; Aplikasi · 8th Generation · Academic year
              2025/2026. This platform is built and maintained by students.
            </p>
          </div>
          <div className="text-left md:text-right">
            <p className="font-mono text-[0.5625rem] uppercase tracking-[0.18em] text-canvas/35">
             The faces of tomorrow. Shaped by Ideas, Driven by Innovation.
           </p>
            <Link
              to="/about"
              className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-canvas/50 transition hover:text-canvas"
            >
              Read our story <ArrowUpRight size={13} />
            </Link>
          </div>
        </div>

        <div className="flex flex-col gap-3 border-t border-white/10 py-6 text-[0.625rem] text-canvas/35 sm:flex-row sm:items-center sm:justify-between">
          <p>© 2026 SIJA Nine · SMK Negeri 9 Bekasi. All student work belongs to its creators.</p>
          <div className="flex items-center gap-5 font-mono uppercase tracking-[0.14em]">
            <span>Built for the web</span>
            <span className="hidden sm:inline">·</span>
            <span>Frontend prototype v1.0</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
