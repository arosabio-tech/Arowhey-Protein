import type { ReactNode } from "react";

type BadgeTone = "neutral" | "outline" | "dark" | "warning" | "success" | "pill";

const toneClasses: Record<BadgeTone, string> = {
  neutral: "bg-light text-ink-secondary border border-border-subtle",
  outline: "bg-transparent text-ink-secondary border border-border-strong",
  dark: "bg-navy text-inverse border border-navy",
  warning: "bg-light text-navy border border-primary",
  success: "bg-primary/25 text-navy border border-primary",
  pill: "bg-light text-navy border border-border-subtle",
};

interface BadgeProps {
  children: ReactNode;
  tone?: BadgeTone;
  className?: string;
}

export function Badge({ children, tone = "neutral", className = "" }: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium tracking-wide ${toneClasses[tone]} ${className}`}
    >
      {children}
    </span>
  );
}
