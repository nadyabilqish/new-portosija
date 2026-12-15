import type { ReactNode } from "react";
import { cn } from "../../utils/format";

interface DashboardHeaderProps {
  eyebrow?: string;
  title: ReactNode;
  description?: string;
  actions?: ReactNode;
  className?: string;
}

export function DashboardHeader({
  eyebrow,
  title,
  description,
  actions,
  className,
}: DashboardHeaderProps) {
  return (
    <div
      className={cn(
        "flex flex-col justify-between gap-4 border-b border-line pb-6 sm:flex-row sm:items-end",
        className,
      )}
    >
      <div>
        {eyebrow && <p className="label text-ink-faint">{eyebrow}</p>}
        <h1 className="mt-2 text-[clamp(1.7rem,3.2vw,2.5rem)] font-bold leading-[1.02] tracking-[-0.045em] text-ink">
          {title}
        </h1>
        {description && (
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-ink-soft">{description}</p>
        )}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
  );
}

interface PanelProps {
  title?: string;
  description?: string;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
  padded?: boolean;
}

export function Panel({
  title,
  description,
  action,
  children,
  className,
  padded = true,
}: PanelProps) {
  return (
    <section className={cn("border border-line bg-paper", className)}>
      {(title || action) && (
        <header className="flex flex-wrap items-start justify-between gap-3 border-b border-line px-5 py-4">
          <div>
            {title && (
              <h2 className="text-sm font-bold tracking-[-0.01em] text-ink">{title}</h2>
            )}
            {description && <p className="mt-0.5 text-xs text-ink-faint">{description}</p>}
          </div>
          {action}
        </header>
      )}
      <div className={padded ? "p-5" : ""}>{children}</div>
    </section>
  );
}

interface StatCardProps {
  label: string;
  value: string | number;
  meta?: string;
  icon?: ReactNode;
  accent?: boolean;
}

export function StatCard({ label, value, meta, icon, accent }: StatCardProps) {
  return (
    <div
      className={cn(
        "relative overflow-hidden border p-5",
        accent ? "border-electric-dark bg-electric-dark text-white" : "border-line bg-paper",
      )}
    >
      <div className="flex items-center justify-between">
        <p
          className={cn(
            "font-mono text-[0.5625rem] uppercase tracking-[0.14em]",
            accent ? "text-white" : "text-ink-faint",
          )}
        >
          {label}
        </p>
        {icon && (
          <span className={accent ? "text-[#d9deff]" : "text-ink-faint"}>{icon}</span>
        )}
      </div>
      <p
        className={cn(
          "mt-5 text-[2.4rem] font-extrabold leading-none tracking-[-0.05em]",
          accent ? "text-white" : "text-ink",
        )}
      >
        {value}
      </p>
      {meta && (
        <p className={cn("mt-2 text-[0.6875rem]", accent ? "text-[#d9deff]" : "text-ink-faint")}>
          {meta}
        </p>
      )}
    </div>
  );
}

export function CompletionRing({ value, size = 96 }: { value: number; size?: number }) {
  const radius = (size - 10) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (Math.min(100, Math.max(0, value)) / 100) * circumference;

  return (
    <div className="relative" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90" aria-hidden="true">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="#e2ddd2"
          strokeWidth="7"
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="#526BFF"
          strokeWidth="7"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          className="transition-[stroke-dashoffset] duration-700"
        />
      </svg>
      <span className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-lg font-extrabold tracking-[-0.04em] text-ink">{value}%</span>
        <span className="font-mono text-[0.4375rem] uppercase tracking-[0.12em] text-ink-faint">
          complete
        </span>
      </span>
    </div>
  );
}

export function MiniStatus({
  tone,
  children,
}: {
  tone: "green" | "amber" | "blue" | "red";
  children: ReactNode;
}) {
  const map = {
    green: "bg-emerald-50 text-emerald-800 border-emerald-700/15",
    amber: "bg-amber-50 text-amber-900 border-amber-600/15",
    blue: "bg-electric/5 text-electric-dark border-electric/15",
    red: "bg-signal/5 text-signal border-signal/15",
  };
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 font-mono text-[0.5625rem] uppercase tracking-[0.12em]",
        map[tone],
      )}
    >
      <span
        className={cn(
          "size-1.5 rounded-full",
          tone === "green"
            ? "bg-emerald-500"
            : tone === "amber"
              ? "bg-amber-500"
              : tone === "red"
                ? "bg-signal"
                : "bg-electric",
        )}
      />
      {children}
    </span>
  );
}
