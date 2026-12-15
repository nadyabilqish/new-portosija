import { cn } from "../../utils/format";
import schoolLogo from "../../assets/school-logo.png";
import sijaLogo from "../../assets/sija-logo.jpeg";

interface BrandProps {
  tone?: "light" | "dark";
  compact?: boolean;
  className?: string;
}

export function BrandMark({
  tone = "light",
  className,
}: {
  tone?: "light" | "dark";
  className?: string;
}) {
  const base = tone === "dark" ? "bg-canvas" : "bg-ink";
  return (
    <span
      className={cn("grid size-8 shrink-0 grid-cols-2 gap-[3px]", className)}
      aria-hidden="true"
    >
      <span className={cn("rounded-[1px]", base)} />
      <span className="rounded-[1px] bg-electric" />
      <span className={cn("rounded-[1px]", base)} />
      <span className="rounded-[1px] bg-signal" />
    </span>
  );
}

export function Logo({ tone = "light", compact = false, className }: BrandProps) {
  return (
    <span className={cn("inline-flex items-center gap-3", className)}>
      <BrandMark tone={tone} />
      {!compact && (
        <span className="flex flex-col">
          <span
            className={cn(
              "text-[0.95rem] font-extrabold leading-none tracking-[-0.02em]",
              tone === "dark" ? "text-canvas" : "text-ink",
            )}
          >
            SIJA NINE
          </span>
          <span
            className={cn(
              "mt-1 font-mono text-[0.5rem] uppercase leading-none tracking-[0.2em]",
              tone === "dark" ? "text-canvas/55" : "text-ink-faint",
            )}
          >
            Student Portfolio
          </span>
        </span>
      )}
    </span>
  );
}

interface SchoolLockupProps {
  className?: string;
  tone?: "light" | "dark";
  compact?: boolean;
}

export function SchoolLockup({ className, tone = "light", compact }: SchoolLockupProps) {
  return (
    <div className={cn("flex items-center gap-3", className)}>
      <span className="grid size-9 shrink-0 place-items-center overflow-hidden rounded-full bg-white ring-1 ring-black/5">
        <img
          src={schoolLogo}
          alt="SMK Negeri 9 Bekasi"
          className="h-8 w-8 object-contain"
        />
      </span>
      <span className="grid size-9 shrink-0 place-items-center overflow-hidden rounded-full bg-[#05070d] ring-1 ring-black/10">
        <img
          src={sijaLogo}
          alt="SIJA — Sistem Informasi Jaringan & Aplikasi"
          className="h-9 w-9 object-cover"
        />
      </span>
      {!compact && (
        <span className="flex flex-col">
          <span
            className={cn(
              "text-[0.6875rem] font-bold leading-tight",
              tone === "dark" ? "text-canvas" : "text-ink",
            )}
          >
            SMK Negeri 9 Bekasi
          </span>
          <span
            className={cn(
              "font-mono text-[0.5rem] uppercase leading-tight tracking-[0.14em]",
              tone === "dark" ? "text-canvas/50" : "text-ink-faint",
            )}
          >
            SIJA · Official Platform
          </span>
        </span>
      )}
    </div>
  );
}
