import type { ReactNode } from "react";
import { cn } from "../../utils/format";

interface BadgeProps {
  children: ReactNode;
  tone?: "default" | "blue" | "red" | "dark" | "green" | "outline";
  className?: string;
}

const tones: Record<NonNullable<BadgeProps["tone"]>, string> = {
  default: "bg-mist text-ink",
  blue: "bg-electric/10 text-electric-dark",
  red: "bg-signal/10 text-signal",
  dark: "bg-navy text-canvas",
  green: "bg-emerald-600/10 text-emerald-700",
  outline: "border border-line bg-transparent text-ink-soft",
};

export function Badge({ children, tone = "default", className }: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 font-mono text-[0.625rem] uppercase leading-none tracking-[0.13em]",
        tones[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}
