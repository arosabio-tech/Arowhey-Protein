import Link from "next/link";
import type { ButtonHTMLAttributes, ReactNode } from "react";

type ButtonVariant = "primary" | "light" | "outline" | "outlineInverse" | "ghost";
type ButtonSize = "sm" | "md" | "lg";

const variantClasses: Record<ButtonVariant, string> = {
  primary:
    "bg-primary text-navy hover:bg-primary-hover focus-visible:ring-navy border border-primary",
  light:
    "bg-surface text-navy hover:bg-light focus-visible:ring-surface border border-surface",
  outline:
    "bg-transparent text-navy hover:bg-light focus-visible:ring-navy border border-border-strong",
  outlineInverse:
    "bg-transparent text-inverse hover:bg-slate/65 focus-visible:ring-light border border-light/40",
  ghost:
    "bg-transparent text-ink-secondary hover:bg-light hover:text-ink focus-visible:ring-navy border border-transparent",
};

const sizeClasses: Record<ButtonSize, string> = {
  sm: "h-9 px-4 text-xs font-semibold rounded-lg",
  md: "h-11 px-6 text-sm font-semibold rounded-lg",
  lg: "h-12 px-8 text-[15px] font-semibold rounded-lg",
};

const baseClasses =
  "inline-flex items-center justify-center gap-2 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:opacity-50 disabled:pointer-events-none cursor-pointer";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  children: ReactNode;
}

export function Button({
  variant = "primary",
  size = "md",
  className = "",
  children,
  type = "button",
  ...rest
}: ButtonProps) {
  return (
    <button
      type={type}
      className={`${baseClasses} ${variantClasses[variant]} ${sizeClasses[size]} ${className}`}
      {...rest}
    >
      {children}
    </button>
  );
}

interface ButtonLinkProps {
  href: string;
  variant?: ButtonVariant;
  size?: ButtonSize;
  className?: string;
  children: ReactNode;
}

export function ButtonLink({
  href,
  variant = "primary",
  size = "md",
  className = "",
  children,
}: ButtonLinkProps) {
  return (
    <Link
      href={href}
      className={`${baseClasses} ${variantClasses[variant]} ${sizeClasses[size]} ${className}`}
    >
      {children}
    </Link>
  );
}
