"use client";

import { CheckCircle2, Circle } from "lucide-react";

interface PasswordChecklistProps {
  id: string;
  password: string;
  confirmPassword?: string;
  showMismatchHint?: boolean;
  showUnmetAsError?: boolean;
}

export interface PasswordRuleStatus {
  key: string;
  label: string;
  met: boolean;
}

export function getPasswordRequirementsStatus(
  password: string,
  confirmPassword?: string,
): PasswordRuleStatus[] {
  const rules: PasswordRuleStatus[] = [
    {
      key: "length",
      label: "8–72 characters",
      met: password.length >= 8 && password.length <= 72,
    },
    {
      key: "uppercase",
      label: "One uppercase letter (A–Z)",
      met: /[A-Z]/.test(password),
    },
    {
      key: "lowercase",
      label: "One lowercase letter (a–z)",
      met: /[a-z]/.test(password),
    },
    {
      key: "number",
      label: "One number (0–9)",
      met: /\d/.test(password),
    },
  ];

  if (confirmPassword !== undefined) {
    rules.push({
      key: "match",
      label: "Passwords match",
      met: password.length > 0 && password === confirmPassword,
    });
  }

  return rules;
}

export function PasswordChecklist({
  id,
  password,
  confirmPassword,
  showMismatchHint = false,
  showUnmetAsError = false,
}: PasswordChecklistProps) {
  const rules = getPasswordRequirementsStatus(
    password,
    showMismatchHint ? confirmPassword : undefined,
  );

  return (
    <ul
      id={id}
      aria-label="Password requirements"
      className="mt-2 grid grid-cols-1 gap-1.5 rounded-lg border border-border-subtle bg-surface/90 px-3 py-2.5 sm:grid-cols-2"
    >
      {rules.map((rule) => {
        const textClass = rule.met
          ? "text-success"
          : showUnmetAsError
            ? "text-error"
            : "text-ink-muted";

        return (
          <li
            key={rule.key}
            data-met={rule.met ? "true" : "false"}
            className={`flex items-center gap-1.5 text-xs font-medium ${textClass}`}
          >
            {rule.met ? (
              <CheckCircle2
                className="h-3.5 w-3.5 shrink-0 text-success"
                aria-hidden="true"
              />
            ) : (
              <Circle
                className="h-3.5 w-3.5 shrink-0 opacity-70"
                aria-hidden="true"
              />
            )}
            <span>{rule.label}</span>
          </li>
        );
      })}
    </ul>
  );
}
