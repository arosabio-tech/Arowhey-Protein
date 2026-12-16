"use client";

import { Check } from "lucide-react";
import { getAvailabilityLabel } from "@/lib/formatters";
import { ProductVariant } from "@/types/product";

interface FlavourSelectorProps {
  variants: ProductVariant[];
  selectedSlug: string;
  onSelect: (variantSlug: string) => void;
}

export function FlavourSelector({
  variants,
  selectedSlug,
  onSelect,
}: FlavourSelectorProps) {
  if (variants.length === 0) {
    return (
      <div className="rounded-lg border border-border-subtle bg-light p-4 text-sm text-ink-muted">
        No active flavour variants are currently available.
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-ink-secondary">
          Select Flavour
        </span>
        <span className="text-xs text-ink-muted">
          {variants.length} confirmed {variants.length === 1 ? "flavour" : "flavours"}
        </span>
      </div>

      <div
        role="radiogroup"
        aria-label="Product flavour selection"
        className="grid gap-3 sm:grid-cols-2"
      >
        {variants.map((variant) => {
          const isSelected = variant.slug === selectedSlug;
          const availabilityText = getAvailabilityLabel(variant.availabilityStatus);

          return (
            <button
              key={variant._id}
              type="button"
              role="radio"
              aria-checked={isSelected}
              onClick={() => onSelect(variant.slug)}
              className={`flex flex-col justify-between rounded-lg border p-4 text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy ${
                isSelected
                  ? "border-navy bg-navy text-inverse shadow-soft"
                  : "border-border-strong bg-light text-ink hover:border-navy/60"
              }`}
            >
              <div className="flex w-full items-start justify-between gap-2">
                <div>
                  <span className="font-display text-lg font-semibold">
                    {variant.flavour}
                  </span>
                  <p
                    className={`mt-0.5 text-xs ${
                      isSelected ? "text-light/85" : "text-ink-muted"
                    }`}
                  >
                    {variant.netWeight.value} {variant.netWeight.unit} ·{" "}
                    {variant.packaging.description}
                  </p>
                </div>
                <span
                  className={`mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${
                    isSelected
                      ? "border-primary bg-primary text-navy"
                      : "border-border-strong bg-transparent"
                  }`}
                >
                  {isSelected && <Check className="h-3 w-3" aria-hidden="true" />}
                </span>
              </div>

              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-current/15 pt-2.5 text-[11px]">
                <span className={isSelected ? "text-light/85" : "text-ink-muted"}>
                  {availabilityText}
                </span>
                <span
                  className={`font-mono ${
                    isSelected ? "text-primary" : "text-ink-muted"
                  }`}
                >
                  {variant.sku ? `SKU: ${variant.sku}` : "SKU: Pending"}
                </span>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
