import type { ReactNode } from "react";
import { cn } from "../../utils/format";
import { Reveal } from "./Reveal";

interface SectionHeadingProps {
  index?: string;
  eyebrow?: string;
  title: ReactNode;
  description?: ReactNode;
  action?: ReactNode;
  tone?: "light" | "dark";
  className?: string;
}

export function SectionHeading({
  index,
  eyebrow,
  title,
  description,
  action,
  tone = "light",
  className,
}: SectionHeadingProps) {
  const dark = tone === "dark";
  return (
    <Reveal className={cn("w-full", className)}>
      <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
        <div className="max-w-3xl">
          {(index || eyebrow) && (
            <p
              className={cn(
                "label mb-5 flex items-center gap-3",
                dark ? "text-canvas/45" : "text-ink-faint",
              )}
            >
              {index && <span className={dark ? "text-electric" : "text-electric"}>{index}</span>}
              <span className={cn("h-px w-8", dark ? "bg-canvas/20" : "bg-ink/20")} />
              {eyebrow}
            </p>
          )}
          <h2
            className={cn(
              "display-lg",
              dark ? "text-canvas" : "text-ink",
            )}
          >
            {title}
          </h2>
          {description && (
            <p
              className={cn(
                "mt-5 max-w-xl text-[0.95rem] leading-relaxed",
                dark ? "text-canvas/60" : "text-ink-soft",
              )}
            >
              {description}
            </p>
          )}
        </div>
        {action && <div className="shrink-0 pb-0.5">{action}</div>}
      </div>
    </Reveal>
  );
}
