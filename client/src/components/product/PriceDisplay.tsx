import { Badge } from "@/components/ui/Badge";
import { DEMO_PRICING_CONFIG, getDemoDisplayUnitPrice } from "@/config/demoPricing";
import { formatCurrency } from "@/lib/formatters";
import { PendingOrConfirmedStatus } from "@/types/product";

interface PriceDisplayProps {
  mrp: number;
  currency?: string;
  sellingPrice: number | null;
  discountedPrice?: number | null;
  pricingStatus: PendingOrConfirmedStatus;
  variantSlug?: string;
  flavour?: string;
  compact?: boolean;
}

export function PriceDisplay({
  mrp,
  currency = "INR",
  sellingPrice,
  discountedPrice = null,
  pricingStatus,
  variantSlug,
  flavour,
  compact = false,
}: PriceDisplayProps) {
  const hasConfirmedSellingPrice =
    pricingStatus === "confirmed" && typeof sellingPrice === "number" && sellingPrice > 0;

  const activePrice =
    hasConfirmedSellingPrice &&
    typeof discountedPrice === "number" &&
    discountedPrice > 0 &&
    discountedPrice < sellingPrice
      ? discountedPrice
      : sellingPrice;

  if (!hasConfirmedSellingPrice || activePrice === null) {
    const demoDisplayPrice = getDemoDisplayUnitPrice(variantSlug ?? flavour);

    if (demoDisplayPrice !== null) {
      return (
        <div className={compact ? "space-y-1.5" : "space-y-2"}>
          <div className="flex flex-wrap items-baseline gap-2.5">
            <span
              className={`font-display font-semibold tracking-tight text-ink ${
                compact ? "text-2xl" : "text-3xl sm:text-4xl"
              }`}
            >
              {formatCurrency(demoDisplayPrice, currency)}
            </span>
            <span className="text-xs text-ink-muted">per pack (incl. of all taxes)</span>
          </div>
          <div>
            <Badge tone="warning">{DEMO_PRICING_CONFIG.badgeLabel}</Badge>
          </div>
        </div>
      );
    }

    return (
      <div className={compact ? "space-y-1.5" : "space-y-2"}>
        <div className="flex flex-wrap items-baseline gap-2.5">
          <span className="text-xs font-semibold uppercase tracking-wider text-ink-muted">
            MRP
          </span>
          <span
            className={`font-display font-semibold tracking-tight text-ink ${
              compact ? "text-2xl" : "text-3xl sm:text-4xl"
            }`}
          >
            {formatCurrency(mrp, currency)}
          </span>
          <span className="text-xs text-ink-muted">per pack (incl. of all taxes)</span>
        </div>
        <div>
          <Badge tone="warning">Selling price pending confirmation</Badge>
        </div>
      </div>
    );
  }

  return (
    <div className={compact ? "space-y-1" : "space-y-1.5"}>
      <div className="flex flex-wrap items-baseline gap-3">
        <span
          className={`font-display font-semibold tracking-tight text-ink ${
            compact ? "text-2xl" : "text-3xl sm:text-4xl"
          }`}
        >
          {formatCurrency(activePrice, currency)}
        </span>
        {activePrice < mrp && (
          <span className="text-sm text-ink-muted line-through">
            MRP {formatCurrency(mrp, currency)}
          </span>
        )}
      </div>
      {activePrice >= mrp && (
        <p className="text-xs text-ink-muted">MRP {formatCurrency(mrp, currency)} per pack</p>
      )}
    </div>
  );
}
