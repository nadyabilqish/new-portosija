import { useState } from "react";
import { cn, initials } from "../../utils/format";

interface AvatarProps {
  src?: string;
  name: string;
  className?: string;
  imgClassName?: string;
  rounded?: boolean;
  loading?: "lazy" | "eager";
}

const gradients = [
  "linear-gradient(135deg, #526BFF 0%, #0A1020 100%)",
  "linear-gradient(135deg, #E8442E 0%, #7C2D12 100%)",
  "linear-gradient(135deg, #0F766E 0%, #042F2E 100%)",
  "linear-gradient(135deg, #B45309 0%, #451A03 100%)",
  "linear-gradient(135deg, #7C3AED 0%, #2E1065 100%)",
  "linear-gradient(135deg, #D8D2C7 0%, #575751 100%)",
];

function gradientFor(name: string): string {
  const score = name.split("").reduce((total, character) => total + character.charCodeAt(0), 0);
  return gradients[score % gradients.length];
}

export function Avatar({
  src,
  name,
  className,
  imgClassName,
  rounded = false,
  loading = "lazy",
}: AvatarProps) {
  const [failed, setFailed] = useState(false);

  return (
    <div
      className={cn(
        "relative isolate overflow-hidden bg-mist",
        rounded ? "rounded-full" : "rounded-[3px]",
        className,
      )}
      style={{ background: failed || !src ? gradientFor(name) : undefined }}
    >
      {src && !failed ? (
        <img
          src={src}
          alt={name}
          loading={loading}
          onError={() => setFailed(true)}
          className={cn("h-full w-full object-cover", imgClassName)}
        />
      ) : (
        <span
          className="absolute inset-0 flex items-center justify-center font-mono text-[0.65em] font-medium tracking-[0.08em] text-white"
          aria-hidden="true"
        >
          {initials(name)}
        </span>
      )}
    </div>
  );
}
