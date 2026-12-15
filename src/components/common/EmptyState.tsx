import type { ReactNode } from "react";
import { cn } from "../../utils/format";

interface EmptyStateProps {
  icon?: ReactNode;
  title: string;
  description: string;
  action?: ReactNode;
  className?: string;
}

export function EmptyState({ icon, title, description, action, className }: EmptyStateProps) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center border border-dashed border-line bg-paper px-6 py-16 text-center",
        className,
      )}
    >
      {icon && (
        <span className="mb-5 grid size-12 place-items-center rounded-full bg-mist text-ink-soft">
          {icon}
        </span>
      )}
      <h3 className="text-lg font-bold tracking-[-0.02em] text-ink">{title}</h3>
      <p className="mt-2 max-w-sm text-sm leading-relaxed text-ink-soft">{description}</p>
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}
