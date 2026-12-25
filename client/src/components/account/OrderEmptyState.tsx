import { PackageOpen } from "lucide-react";
import { ButtonLink } from "@/components/ui/Button";

export function OrderEmptyState() {
  return (
    <div
      data-testid="orders-empty-state"
      className="mx-auto max-w-2xl rounded-2xl border border-border-subtle bg-light/70 px-6 py-14 text-center shadow-soft sm:px-10 sm:py-16"
    >
      <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-full bg-surface text-navy shadow-soft">
        <PackageOpen className="h-6 w-6" aria-hidden="true" />
      </div>
      <h2 className="font-display text-2xl font-semibold tracking-tight text-ink sm:text-3xl">
        No orders yet
      </h2>
      <p className="mx-auto mt-2.5 max-w-md text-sm leading-relaxed text-ink-secondary sm:text-base">
        You haven&apos;t placed any orders yet. Your orders will appear here once you make a purchase.
      </p>
      <div className="mt-7">
        <ButtonLink
          href="/shop"
          variant="primary"
          size="lg"
          className="w-full sm:w-auto"
        >
          Start Shopping
        </ButtonLink>
      </div>
    </div>
  );
}
