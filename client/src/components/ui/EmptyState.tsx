import { PackageOpen } from "lucide-react";
import { ButtonLink } from "./Button";
import { Container } from "./Container";

interface EmptyStateProps {
  title?: string;
  description?: string;
  actionHref?: string;
  actionLabel?: string;
}

export function EmptyState({
  title = "No Products Available",
  description = "No published products are currently available in the catalog.",
  actionHref = "/",
  actionLabel = "Return Home",
}: EmptyStateProps) {
  return (
    <Container className="py-16 sm:py-24">
      <div className="mx-auto max-w-xl rounded-2xl border border-border-subtle bg-surface p-8 text-center shadow-soft">
        <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-subtle text-ink-secondary">
          <PackageOpen className="h-5 w-5" aria-hidden="true" />
        </div>
        <h2 className="text-xl font-semibold tracking-tight text-ink">{title}</h2>
        <p className="mt-2 text-sm leading-relaxed text-ink-secondary">{description}</p>
        <div className="mt-6">
          <ButtonLink href={actionHref} variant="outline" size="md">
            {actionLabel}
          </ButtonLink>
        </div>
      </div>
    </Container>
  );
}
