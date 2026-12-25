"use client";

import { AlertCircle } from "lucide-react";

export function getAuthInputClassName(hasError: boolean, extraClasses = ""): string {
  const base =
    "h-11 w-full rounded-lg px-3.5 text-sm text-ink placeholder:text-ink-muted transition-colors focus:outline-none focus:ring-2";
  const stateClasses = hasError
    ? "border-2 border-error-border bg-error-bg/75 focus:border-error focus:ring-error/25"
    : "border border-border-subtle bg-surface focus:border-navy focus:ring-primary/40";

  return [base, stateClasses, extraClasses].filter(Boolean).join(" ");
}

interface FormFieldErrorProps {
  id: string;
  message?: string;
}

export function FormFieldError({ id, message }: FormFieldErrorProps) {
  if (!message) {
    return null;
  }

  return (
    <p
      id={id}
      role="alert"
      className="mt-1.5 flex items-start gap-1.5 text-xs font-medium text-error"
    >
      <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-error" aria-hidden="true" />
      <span>{message}</span>
    </p>
  );
}
