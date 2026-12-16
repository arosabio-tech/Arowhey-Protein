"use client";

import { AlertTriangle, RefreshCw } from "lucide-react";
import { Button, ButtonLink } from "./Button";
import { Container } from "./Container";

interface ErrorStateProps {
  title?: string;
  message: string;
  onRetry?: () => void;
  showHomeLink?: boolean;
}

export function ErrorState({
  title = "Unable to Load Catalog",
  message,
  onRetry,
  showHomeLink = true,
}: ErrorStateProps) {
  return (
    <Container className="py-16 sm:py-24">
      <div
        role="alert"
        className="mx-auto max-w-xl rounded-2xl border border-border-subtle bg-surface p-8 text-center shadow-soft"
      >
        <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-subtle text-ink">
          <AlertTriangle className="h-5 w-5" aria-hidden="true" />
        </div>
        <h2 className="text-xl font-semibold tracking-tight text-ink">{title}</h2>
        <p className="mt-2 text-sm leading-relaxed text-ink-secondary">{message}</p>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          {onRetry && (
            <Button onClick={onRetry} variant="primary" size="md">
              <RefreshCw className="h-4 w-4" aria-hidden="true" />
              Try Again
            </Button>
          )}
          {showHomeLink && (
            <ButtonLink href="/" variant="outline" size="md">
              Back to Home
            </ButtonLink>
          )}
        </div>
      </div>
    </Container>
  );
}
