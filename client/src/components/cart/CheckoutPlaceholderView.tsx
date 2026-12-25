"use client";

import { ArrowLeft, Lock, ShieldCheck } from "lucide-react";
import { ButtonLink } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { LoadingState } from "@/components/ui/LoadingState";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { useReconciledCart } from "@/hooks/useCart";

export function CheckoutPlaceholderView() {
  const { hasHydrated, items, summary, isLoadingCatalog } = useReconciledCart();

  return (
    <div>
      <section className="bg-light border-b border-border-subtle py-12 sm:py-16">
        <Container>
          <SectionHeading
            eyebrow="Checkout Preparation"
            title="Checkout"
            description="Order placement, shipping integration, and payment processing are scheduled for the next approved phase."
          />
        </Container>
      </section>

      <section className="bg-surface py-14 sm:py-20">
        <Container>
          {!hasHydrated || isLoadingCatalog ? (
            <LoadingState variant="card" label="Validating cart state..." />
          ) : items.length === 0 || !summary.canProceedToCheckout ? (
            <div className="mx-auto max-w-xl rounded-xl border border-border-subtle bg-light p-8 text-center shadow-soft space-y-4">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-navy text-inverse">
                <Lock className="h-5 w-5" aria-hidden="true" />
              </div>
              <h2 className="font-display text-2xl font-semibold text-ink">
                Checkout Progression Blocked
              </h2>
              <p className="text-sm leading-relaxed text-ink-secondary">
                {summary.checkoutBlockReason ??
                  "Your cart must contain valid, confirmed-price items before proceeding to checkout."}
              </p>
              <div className="pt-2 flex flex-wrap justify-center gap-3">
                <ButtonLink href="/cart" variant="primary" size="md">
                  <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                  Return to Cart
                </ButtonLink>
                <ButtonLink href="/shop" variant="outline" size="md" className="bg-surface">
                  Continue Shopping
                </ButtonLink>
              </div>
            </div>
          ) : (
            <div className="mx-auto max-w-xl rounded-xl border border-border-subtle bg-light p-8 text-center shadow-soft space-y-4">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-primary text-navy">
                <ShieldCheck className="h-5 w-5" aria-hidden="true" />
              </div>
              <h2 className="font-display text-2xl font-semibold text-ink">
                Checkout Phase Pending Approval
              </h2>
              <p className="text-sm leading-relaxed text-ink-secondary">
                Your cart ({summary.totalItemsCount} pack(s)) passed validation. Address capture, Shiprocket shipping, and Razorpay checkout will be enabled in the next phase.
              </p>
              <div className="pt-2">
                <ButtonLink href="/cart" variant="outline" size="md" className="bg-surface">
                  <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                  Back to Cart
                </ButtonLink>
              </div>
            </div>
          )}
        </Container>
      </section>
    </div>
  );
}
