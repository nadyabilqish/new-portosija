import { Loader2 } from "lucide-react";
import { cn } from "../../utils/format";

export function Spinner({ className }: { className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-2 text-sm text-ink-soft", className)}>
      <Loader2 size={16} className="animate-spin" aria-hidden="true" />
      Loading…
    </span>
  );
}

export function PageLoader({ label = "Loading" }: { label?: string }) {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center gap-4">
      <span className="grid size-12 place-items-center rounded-full border border-line bg-paper">
        <Loader2 size={20} className="animate-spin text-electric" aria-hidden="true" />
      </span>
      <p className="label text-ink-faint">{label}</p>
    </div>
  );
}

export function LoadingGrid({ count = 6 }: { count?: number }) {
  return (
    <div className="grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3" aria-hidden="true">
      {Array.from({ length: count }).map((_, index) => (
        <div key={index} className="animate-pulse space-y-4">
          <div className="aspect-[4/5] w-full bg-mist" />
          <div className="h-3 w-24 bg-mist" />
          <div className="h-5 w-3/4 bg-mist" />
          <div className="h-3 w-full bg-mist" />
        </div>
      ))}
    </div>
  );
}
