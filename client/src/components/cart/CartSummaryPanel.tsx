"use client";

import { ArrowRight, Lock, ShieldCheck } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Button, ButtonLink } from "@/components/ui/Button";
import { calculateDemoCartDisplaySummary } from "@/config/demoPricing";
import { formatCurrency } from "@/lib/formatters";
import { CartSummary, ReconciledCartItem } from "@/types/cart";

interface CartSummaryPanelProps {
  summary: CartSummary;
  items?: ReconciledCartItem[];
  onProceedToCheckout: () => void;
}

export function CartSummaryPanel({
  summary,
  items = [],
  onProceedToCheckout,
}: CartSummaryPanelProps) {
  const demoSummary =
    summary.subtotal === null
      ? calculateDemoCartDisplaySummary(items)
      : { isDemoActive: false, demoSubtotal: null };

  return (
    <aside className="border-t-2 border-navy bg-light p-6 sm:p-8 space-y-6 lg:sticky lg:top-24">
      <div className="space-y-1 border-b border-border-subtle pb-4">
        <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-ink-secondary">
          Order Summary
        </p>
        <h2 className="font-display text-2xl font-semibold text-ink">
          Cart Summary
        </h2>
      </div>

      <dl className="space-y-3 text-sm">
        <div className="flex items-center justify-between text-ink-secondary">
          <dt>Total Packs</dt>
          <dd className="font-mono font-semibold text-ink">{summary.totalItemsCount}</dd>
        </div>

        {demoSummary.isDemoActive ? (
          <div className="flex items-center justify-between text-ink-secondary">
            <dt>Pricing Status</dt>
            <dd>
              <Badge tone="warning">Demo display only</Badge>
            </dd>
          </div>
        ) : (
          <div className="flex items-center justify-between text-ink-secondary">
            <dt>Reference MRP Total</dt>
            <dd className="font-mono text-ink">
              {summary.mrpTotal !== null
                ? formatCurrency(summary.mrpTotal, summary.currency)
                : "Pending catalog sync"}
            </dd>
          </div>
        )}

        <div className="border-t border-border-subtle pt-3 flex items-baseline justify-between">
          <dt className="font-semibold text-ink">
            {demoSummary.isDemoActive ? "Demo Display Total" : "Subtotal"}
          </dt>
          <dd className="text-right">
            {summary.subtotal !== null ? (
              <span className="font-display text-2xl font-semibold text-ink">
                {formatCurrency(summary.subtotal, summary.currency)}
              </span>
            ) : demoSummary.isDemoActive && demoSummary.demoSubtotal !== null ? (
              <span className="font-display text-2xl font-semibold text-ink">
                {formatCurrency(demoSummary.demoSubtotal, summary.currency)}
              </span>
            ) : (
              <Badge tone="warning">Pending confirmation</Badge>
            )}
          </dd>
        </div>
      </dl>

      {summary.checkoutBlockReason && (
        <div
          role="status"
          className="rounded-lg border border-primary bg-surface p-4 text-xs leading-relaxed text-ink-secondary"
        >
          <p className="font-semibold text-ink">Checkout Gate</p>
          <p className="mt-1">{summary.checkoutBlockReason}</p>
        </div>
      )}

      <div className="space-y-3 pt-1">
        {summary.canProceedToCheckout ? (
          <Button
            onClick={onProceedToCheckout}
            variant="primary"
            size="lg"
            className="w-full"
          >
            Continue to Checkout
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Button>
        ) : (
          <Button
            type="button"
            disabled
            variant="primary"
            size="lg"
            className="w-full"
          >
            <Lock className="h-4 w-4" aria-hidden="true" />
            Continue to Checkout
          </Button>
        )}

        <ButtonLink href="/shop" variant="outline" size="md" className="w-full bg-surface">
          Continue Shopping
        </ButtonLink>
      </div>

      <div className="flex items-start gap-2.5 border-t border-border-subtle pt-4 text-xs text-ink-muted">
        <ShieldCheck className="h-4 w-4 shrink-0 text-navy mt-0.5" aria-hidden="true" />
        <p>
          Final selling prices, stock availability, and order totals are always validated by the backend server prior to checkout.
        </p>
      </div>
    </aside>
  );
}
