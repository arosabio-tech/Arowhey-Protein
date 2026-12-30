"use client";

import { AlertTriangle, Minus, Plus, Trash2 } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { Badge } from "@/components/ui/Badge";
import { getDemoDisplayUnitPrice } from "@/config/demoPricing";
import { formatCurrency, getAvailabilityLabel } from "@/lib/formatters";
import { ReconciledCartItem } from "@/types/cart";

interface CartItemRowProps {
  entry: ReconciledCartItem;
  onIncrement: (variantId: string, maxAllowed: number) => void;
  onDecrement: (variantId: string) => void;
  onUpdateQuantity: (variantId: string, quantity: number, maxAllowed: number) => void;
  onRemove: (variantId: string) => void;
}

export function CartItemRow({
  entry,
  onIncrement,
  onDecrement,
  onUpdateQuantity,
  onRemove,
}: CartItemRowProps) {
  const { item, variant } = entry;
  const isBrokenItem =
    entry.issue === "product_unavailable" ||
    entry.issue === "variant_removed" ||
    entry.issue === "out_of_stock";

  const isKesar = item.variantSlug.includes("kesar");
  const imagePosition = entry.isOfficialImage
    ? "object-contain p-2"
    : isKesar
      ? "object-cover object-[28%_center]"
      : "object-cover object-[74%_center]";

  const canIncrement =
    entry.isAvailableForPurchase && item.quantity < entry.maxOrderQuantity;

  const demoUnitPrice =
    entry.effectiveUnitPrice === null
      ? getDemoDisplayUnitPrice(item.variantSlug || item.flavour)
      : null;

  return (
    <article className="flex flex-col gap-5 border-t border-border-subtle bg-surface p-5 sm:flex-row sm:items-start sm:justify-between sm:p-6">
      <div className="flex gap-4 sm:gap-5">
        <Link
          href={`/products/${item.productSlug}?flavour=${item.variantSlug}`}
          className="relative h-24 w-24 shrink-0 overflow-hidden rounded-lg border border-border-subtle bg-light sm:h-28 sm:w-28"
        >
          <Image
            src={entry.displayImageUrl}
            alt={`${item.productName} (${item.flavour})`}
            fill
            sizes="112px"
            className={imagePosition}
          />
        </Link>

        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <Badge tone="dark">{item.brand}</Badge>
            <Badge tone="pill">{item.flavour}</Badge>
            {entry.availabilityStatus !== "unavailable" ? (
              <Badge tone="neutral">
                {getAvailabilityLabel(entry.availabilityStatus)}
              </Badge>
            ) : (
              <Badge tone="warning">Unavailable</Badge>
            )}
          </div>

          <Link
            href={`/products/${item.productSlug}?flavour=${item.variantSlug}`}
            className="block font-display text-lg font-semibold text-ink hover:underline sm:text-xl"
          >
            {item.productName}
          </Link>

          <p className="text-xs text-ink-secondary">
            {item.netWeight.value} {item.netWeight.unit} · {item.packaging.description} (approx.{" "}
            {item.packaging.sachetWeightGrams} g per sachet)
          </p>

          <p className="font-mono text-[11px] text-ink-muted">
            {variant?.sku ? `SKU: ${variant.sku}` : "SKU: Pending confirmation"}
          </p>

          {entry.issueMessage && entry.issue !== "pricing_pending" && (
            <div
              role="alert"
              className="mt-2 flex flex-wrap items-center gap-2 rounded-lg border border-primary bg-light px-3 py-2 text-xs text-navy"
            >
              <AlertTriangle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>{entry.issueMessage}</span>
              {entry.issue === "exceeds_stock" && entry.maxOrderQuantity > 0 && (
                <button
                  type="button"
                  onClick={() =>
                    onUpdateQuantity(
                      item.variantId,
                      entry.maxOrderQuantity,
                      entry.maxOrderQuantity,
                    )
                  }
                  className="font-semibold underline underline-offset-4 cursor-pointer"
                >
                  Adjust to {entry.maxOrderQuantity}
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      <div className="flex flex-row items-center justify-between gap-4 border-t border-border-subtle pt-4 sm:flex-col sm:items-end sm:border-t-0 sm:pt-0">
        {/* Price Area */}
        <div className="text-left sm:text-right">
          {entry.effectiveUnitPrice !== null && entry.lineSellingTotal !== null ? (
            <div className="space-y-0.5">
              <p className="font-display text-xl font-semibold text-ink">
                {formatCurrency(entry.lineSellingTotal, entry.currency)}
              </p>
              <p className="text-xs text-ink-muted">
                {formatCurrency(entry.effectiveUnitPrice, entry.currency)} / pack
              </p>
            </div>
          ) : demoUnitPrice !== null ? (
            <div className="space-y-1">
              <p className="font-display text-xl font-semibold text-ink">
                {formatCurrency(demoUnitPrice * item.quantity, entry.currency)}
              </p>
              <p className="text-xs text-ink-muted">
                {formatCurrency(demoUnitPrice, entry.currency)} / pack
              </p>
              <Badge tone="warning">Demo display price</Badge>
            </div>
          ) : entry.mrp !== null ? (
            <div className="space-y-1">
              <p className="text-xs text-ink-muted">
                MRP {formatCurrency(entry.mrp, entry.currency)} / pack
              </p>
              {entry.lineMrpTotal !== null && item.quantity > 1 && (
                <p className="text-xs font-medium text-ink-secondary">
                  Total MRP: {formatCurrency(entry.lineMrpTotal, entry.currency)}
                </p>
              )}
              <Badge tone="warning">Selling price pending</Badge>
            </div>
          ) : (
            <Badge tone="warning">Price unavailable</Badge>
          )}
        </div>

        {/* Quantity Controls & Remove */}
        <div className="flex items-center gap-3">
          {!isBrokenItem && (
            <div
              className="inline-flex items-center rounded-lg border border-border-strong bg-light"
              aria-label={`Quantity controls for ${item.flavour}`}
            >
              <button
                type="button"
                onClick={() => onDecrement(item.variantId)}
                aria-label={`Decrease ${item.flavour} quantity`}
                className="flex h-9 w-9 items-center justify-center text-ink transition-colors hover:bg-surface rounded-l-lg cursor-pointer"
              >
                <Minus className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
              <span
                data-testid={`cart-qty-${item.variantSlug}`}
                className="min-w-9 text-center font-mono text-sm font-semibold text-ink"
              >
                {item.quantity}
              </span>
              <button
                type="button"
                onClick={() => onIncrement(item.variantId, entry.maxOrderQuantity)}
                disabled={!canIncrement}
                aria-label={`Increase ${item.flavour} quantity`}
                className="flex h-9 w-9 items-center justify-center text-ink transition-colors hover:bg-surface rounded-r-lg disabled:opacity-40 disabled:pointer-events-none cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          )}

          <button
            type="button"
            onClick={() => onRemove(item.variantId)}
            aria-label={`Remove ${item.flavour} from cart`}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-border-subtle px-3 text-xs font-medium text-ink-secondary transition-colors hover:border-navy hover:text-ink cursor-pointer"
          >
            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Remove</span>
          </button>
        </div>
      </div>
    </article>
  );
}
