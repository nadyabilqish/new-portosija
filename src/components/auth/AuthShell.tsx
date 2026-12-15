import type { ReactNode } from "react";
import { ArrowLeft } from "lucide-react";
import { Link } from "react-router";
import { BrandMark, Logo, SchoolLockup } from "../common/Logo";

interface AuthShellProps {
  eyebrow: string;
  title: ReactNode;
  description: string;
  children: ReactNode;
  footer?: ReactNode;
  asideStatement: ReactNode;
  asideNote?: string;
}

export function AuthShell({
  eyebrow,
  title,
  description,
  children,
  footer,
  asideStatement,
  asideNote,
}: AuthShellProps) {
  return (
    <div className="grid min-h-screen bg-canvas lg:grid-cols-[0.92fr_1.08fr]">
      <aside className="grain relative hidden flex-col justify-between overflow-hidden bg-navy p-10 text-canvas lg:flex xl:p-14">
        <div className="absolute inset-0 grid-lines-dark opacity-50" />
        <div
          className="pointer-events-none absolute -right-24 top-1/4 size-80 rounded-full opacity-25 blur-[90px]"
          style={{ backgroundColor: "#526BFF" }}
        />
        <div className="relative z-10">
          <Link to="/" aria-label="SIJA Nine home">
            <Logo tone="dark" />
          </Link>
        </div>

        <div className="relative z-10 max-w-lg">
          <span className="inline-flex items-center gap-2 border border-white/15 px-3 py-1.5 font-mono text-[0.5625rem] uppercase tracking-[0.16em] text-canvas/55">
            <span className="size-1.5 rounded-full bg-emerald-400" />
            Official platform · 8th generation
          </span>
          <p className="mt-8 font-serif text-[clamp(2.5rem,4vw,4rem)] italic leading-[1.02] text-canvas">
            {asideStatement}
          </p>
          {asideNote && (
            <p className="mt-6 max-w-sm text-sm leading-relaxed text-canvas/50">{asideNote}</p>
          )}
        </div>

        <div className="relative z-10">
          <div className="mb-5 flex items-center gap-3">
            <span className="h-px w-10 bg-signal" />
            <span className="font-mono text-[0.5625rem] uppercase tracking-[0.16em] text-canvas/35">
              Xtion of Xtors
            </span>
          </div>
          <SchoolLockup tone="dark" />
        </div>
      </aside>

      <main className="flex min-h-screen flex-col">
        <div className="flex items-center justify-between border-b border-line px-5 py-4 sm:px-8 lg:px-10">
          <Link to="/" className="lg:hidden">
            <Logo />
          </Link>
          <Link
            to="/"
            className="ml-auto inline-flex items-center gap-2 text-xs font-semibold text-ink-soft transition hover:text-electric"
          >
            <ArrowLeft size={13} /> Back to site
          </Link>
        </div>

        <div className="flex flex-1 items-center justify-center px-5 py-10 sm:px-8 lg:px-12">
          <div className="w-full max-w-md">
            <div className="flex items-center gap-2">
              <BrandMark />
              <p className="label text-ink-faint">{eyebrow}</p>
            </div>
            <h1 className="mt-6 text-[clamp(2rem,4vw,2.9rem)] font-bold leading-[1.02] tracking-[-0.045em] text-ink">
              {title}
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-ink-soft">{description}</p>
            <div className="mt-8">{children}</div>
            {footer && <div className="mt-7 border-t border-line pt-5">{footer}</div>}
          </div>
        </div>

        <div className="flex items-center justify-between border-t border-line px-5 py-4 font-mono text-[0.5rem] uppercase tracking-[0.14em] text-ink-faint sm:px-8 lg:px-10">
          <span>SIJA Nine · SMK Negeri 9 Bekasi</span>
          <span className="hidden sm:block">Secure student access</span>
        </div>
      </main>
    </div>
  );
}
