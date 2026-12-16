"use client";

import Image from "next/image";
import { useState } from "react";
import { PriceDisplay } from "@/components/product/PriceDisplay";
import { ButtonLink } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { getAvailabilityLabel } from "@/lib/formatters";
import { resolveVariantEditorialImage } from "@/lib/mediaSlots";
import { Product } from "@/types/product";

interface FlavourShowcaseProps {
  product: Product;
}

export function FlavourShowcase({ product }: FlavourShowcaseProps) {
  const variants = product.variants;
  const [selectedSlug, setSelectedSlug] = useState(variants[0]?.slug ?? "");

  const activeVariant =
    variants.find((v) => v.slug === selectedSlug) ?? variants[0] ?? null;

  if (!activeVariant) {
    return null;
  }

  const backdropUrl = resolveVariantEditorialImage(activeVariant);
  const isKesar = activeVariant.slug.includes("kesar");

  return (
    <section
      aria-label="Flavour showcase"
      className="relative overflow-hidden bg-light text-ink"
    >
      <div className="relative min-h-[560px] sm:min-h-[620px] flex items-center">
        <Image
          key={backdropUrl}
          src={backdropUrl}
          alt={`${activeVariant.flavour} flavour visual presentation for ${product.name}`}
          fill
          sizes="100vw"
          className={`object-cover object-center transition-opacity duration-300 ${
            isKesar ? "" : "-scale-x-100"
          }`}
        />

        {/* Directional Ice Blue scrim ensuring crisp Deep Navy & Slate Blue contrast */}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-l from-light/96 via-light/84 to-transparent"
        />

        <Container className="relative z-10 py-16 sm:py-24">
          <div className="ml-auto max-w-xl space-y-6">
            <div className="space-y-2">
              <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-ink-secondary">
                Two Confirmed Flavours · One Formulation
              </p>
              <h2 className="font-display text-3xl font-semibold leading-[1.08] tracking-[-0.02em] text-ink sm:text-4xl lg:text-[2.85rem]">
                A Flavour for Your Daily Routine
              </h2>
            </div>

            {/* Interactive Rounded Pill Tabs */}
            <div
              role="tablist"
              aria-label="Confirmed product flavours"
              className="flex flex-wrap gap-2.5"
            >
              {variants.map((variant) => {
                const isSelected = variant.slug === activeVariant.slug;
                return (
                  <button
                    key={variant._id}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    onClick={() => setSelectedSlug(variant.slug)}
                    className={`rounded-full px-5 py-2 text-sm font-semibold transition-colors cursor-pointer ${
                      isSelected
                        ? "bg-navy text-inverse"
                        : "bg-surface text-ink border border-border-strong hover:bg-light"
                    }`}
                  >
                    {variant.flavour}
                  </button>
                );
              })}
            </div>

            <div className="space-y-3 border-t border-border-strong pt-5">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h3 className="font-display text-2xl font-semibold text-ink">
                  {activeVariant.flavour}
                </h3>
                <span className="text-xs font-medium text-ink-secondary">
                  {getAvailabilityLabel(activeVariant.availabilityStatus)}
                </span>
              </div>

              <p className="text-sm leading-relaxed text-ink-secondary">
                {activeVariant.netWeight.value} {activeVariant.netWeight.unit} pack ·{" "}
                {activeVariant.packaging.description} (approx.{" "}
                {activeVariant.packaging.sachetWeightGrams} g per sachet) ·{" "}
                {activeVariant.sku ? `SKU: ${activeVariant.sku}` : "SKU pending confirmation"}
              </p>

              <PriceDisplay
                mrp={activeVariant.mrp}
                currency={activeVariant.currency}
                sellingPrice={activeVariant.sellingPrice}
                discountedPrice={activeVariant.discountedPrice}
                pricingStatus={activeVariant.pricingStatus}
                compact
              />
            </div>

            <div className="pt-1">
              <ButtonLink
                href={`/products/${product.slug}?flavour=${activeVariant.slug}`}
                variant="primary"
                size="lg"
              >
                Explore {activeVariant.flavour} Pack
              </ButtonLink>
            </div>
          </div>
        </Container>
      </div>
    </section>
  );
}
