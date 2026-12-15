import { Loader2 } from "lucide-react";
import type { ButtonHTMLAttributes, ReactNode } from "react";
import { Link } from "react-router";
import { cn } from "../../utils/format";

export type ButtonVariant =
  | "primary"
  | "electric"
  | "outline"
  | "ghost"
  | "light"
  | "dark"
  | "danger";

export type ButtonSize = "sm" | "md" | "lg";

const variantClasses: Record<ButtonVariant, string> = {
  primary: "bg-ink text-canvas hover:bg-electric",
  electric: "bg-electric text-white hover:bg-electric-dark",
  outline:
    "border border-ink/25 bg-transparent text-ink hover:border-ink hover:bg-ink hover:text-canvas",
  ghost: "bg-transparent text-ink hover:bg-ink/[0.06]",
  light: "border border-line bg-paper text-ink hover:border-ink",
  dark: "bg-navy text-canvas hover:bg-navy-soft",
  danger: "bg-signal text-white hover:bg-[#a82a12]",
};

const sizeClasses: Record<ButtonSize, string> = {
  sm: "h-9 gap-1.5 px-3.5 text-xs",
  md: "h-11 gap-2 px-5 text-[0.8125rem]",
  lg: "h-12 gap-2.5 px-6 text-sm sm:h-[3.25rem] sm:px-7",
};

export function buttonStyles(
  variant: ButtonVariant = "primary",
  size: ButtonSize = "md",
  className?: string,
): string {
  return cn(
    "inline-flex select-none items-center justify-center rounded-[3px] font-semibold tracking-[-0.01em] transition-all duration-300 disabled:pointer-events-none disabled:opacity-50",
    variantClasses[variant],
    sizeClasses[size],
    className,
  );
}

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  iconLeft?: ReactNode;
  iconRight?: ReactNode;
  fullWidth?: boolean;
}

export function Button({
  variant = "primary",
  size = "md",
  loading = false,
  iconLeft,
  iconRight,
  fullWidth,
  className,
  children,
  disabled,
  ...props
}: ButtonProps) {
  return (
    <button
      className={buttonStyles(variant, size, cn(fullWidth && "w-full", className))}
      disabled={disabled || loading}
      {...props}
    >
      {loading ? <Loader2 size={16} className="animate-spin" aria-hidden="true" /> : iconLeft}
      {children}
      {!loading && iconRight}
    </button>
  );
}

interface LinkButtonProps {
  to: string;
  children: ReactNode;
  variant?: ButtonVariant;
  size?: ButtonSize;
  iconLeft?: ReactNode;
  iconRight?: ReactNode;
  className?: string;
  external?: boolean;
  ariaLabel?: string;
}

export function LinkButton({
  to,
  children,
  variant = "primary",
  size = "md",
  iconLeft,
  iconRight,
  className,
  external,
  ariaLabel,
}: LinkButtonProps) {
  const classes = buttonStyles(variant, size, className);
  if (external) {
    return (
      <a
        href={to}
        target="_blank"
        rel="noreferrer noopener"
        className={classes}
        aria-label={ariaLabel}
      >
        {iconLeft}
        {children}
        {iconRight}
      </a>
    );
  }
  return (
    <Link to={to} className={classes} aria-label={ariaLabel}>
      {iconLeft}
      {children}
      {iconRight}
    </Link>
  );
}
