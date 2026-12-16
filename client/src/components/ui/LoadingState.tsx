import { Container } from "./Container";

interface LoadingStateProps {
  variant?: "page" | "card" | "inline";
  label?: string;
}

export function LoadingState({
  variant = "page",
  label = "Loading product catalog...",
}: LoadingStateProps) {
  if (variant === "inline") {
    return (
      <div
        role="status"
        aria-live="polite"
        className="flex items-center gap-3 rounded-xl border border-border-subtle bg-surface px-4 py-3 text-sm text-ink-muted"
      >
        <span className="h-4 w-4 animate-spin rounded-full border-2 border-border-strong border-t-navy" />
        <span>{label}</span>
      </div>
    );
  }

  if (variant === "card") {
    return (
      <div
        role="status"
        aria-live="polite"
        className="grid gap-8 rounded-2xl border border-border-subtle bg-surface p-6 shadow-soft lg:grid-cols-2 lg:p-10"
      >
        <div className="aspect-square w-full animate-pulse rounded-xl bg-subtle" />
        <div className="flex flex-col justify-center space-y-4">
          <div className="h-4 w-32 animate-pulse rounded bg-subtle" />
          <div className="h-8 w-3/4 animate-pulse rounded bg-subtle" />
          <div className="h-20 w-full animate-pulse rounded bg-subtle" />
          <div className="h-10 w-44 animate-pulse rounded-xl bg-subtle" />
        </div>
        <span className="sr-only">{label}</span>
      </div>
    );
  }

  return (
    <Container className="py-16 sm:py-24">
      <div role="status" aria-live="polite" className="space-y-10">
        <div className="grid gap-10 lg:grid-cols-2">
          <div className="space-y-5">
            <div className="h-6 w-40 animate-pulse rounded-full bg-subtle" />
            <div className="h-12 w-4/5 animate-pulse rounded-lg bg-subtle" />
            <div className="h-24 w-full animate-pulse rounded-lg bg-subtle" />
            <div className="flex gap-3">
              <div className="h-12 w-40 animate-pulse rounded-xl bg-subtle" />
              <div className="h-12 w-36 animate-pulse rounded-xl bg-subtle" />
            </div>
          </div>
          <div className="aspect-[4/3] w-full animate-pulse rounded-2xl bg-subtle" />
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div className="h-32 animate-pulse rounded-2xl bg-subtle" />
          <div className="h-32 animate-pulse rounded-2xl bg-subtle" />
          <div className="h-32 animate-pulse rounded-2xl bg-subtle" />
        </div>
        <span className="sr-only">{label}</span>
      </div>
    </Container>
  );
}
