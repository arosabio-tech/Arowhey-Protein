"use client";

import Image from "next/image";
import { useState } from "react";
import { PriceDisplay } from "@/components/product/PriceDisplay";
import { ButtonLink } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { HOMEPAGE_CONTENT } from "@/data/homepageContent";
import { EDITORIAL_MEDIA_SLOTS } from "@/lib/mediaSlots";
import { Product } from "@/types/product";

interface FlavourShowcaseProps {
  product: Product;
}

export function FlavourShowcase({ product }: FlavourShowcaseProps) {
  const { flavours } = HOMEPAGE_CONTENT;
  const variants = product.variants;
  const [selectedSlug, setSelectedSlug] = useState(variants[0]?.slug ?? "");

  const activeVariant =
    variants.find((v) => v.slug === selectedSlug) ?? variants[0] ?? null;

  if (!activeVariant) {
    return null;
  }

  const backdropUrl =
    activeVariant.images[0]?.url ?? EDITORIAL_MEDIA_SLOTS.homepageFlavourShowcase;
  const flavourCopy =
    flavours.variants.find((entry) =>
      activeVariant.slug.toLowerCase().includes(entry.slugMatch),
    ) ?? flavours.variants[0];

  return (
    <section
      aria-label="Flavour showcase"
      className="relative overflow-hidden bg-light text-ink"
    >
      {/* Tablet & Mobile stacked showcase (preserves both flavour packs uncropped) */}
      <div className="relative aspect-[2130/1270] w-full bg-light lg:hidden">
        <Image
          src={backdropUrl}
          alt="AROWHEY++ Chocolate and Kesar Elaichi 300g whey protein packs alongside chocolate and saffron cardamom protein drinks"
          fill
          sizes="100vw"
          className="object-cover object-left"
        />
      </div>

      <div className="relative lg:min-h-[640px] flex items-center">
        <Image
          src={backdropUrl}
          alt="AROWHEY++ Chocolate and Kesar Elaichi 300g whey protein packs alongside chocolate and saffron cardamom protein drinks"
          fill
          sizes="100vw"
          className="hidden lg:block object-contain object-left transition-opacity duration-300"
        />

        {/* Directional Ice Blue scrim ensuring crisp Deep Navy & Slate Blue contrast */}
        <div
          aria-hidden="true"
          className="hidden lg:block absolute inset-0 bg-gradient-to-l from-light via-light/90 via-[42%] to-transparent"
        />

        <Container className="relative z-10 py-10 sm:py-14 lg:py-24">
          <div className="ml-auto max-w-2xl lg:max-w-md xl:max-w-lg space-y-6">
            <div className="space-y-3">
              <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-ink-secondary">
                {flavours.smallHeading}
              </p>
              <h2 className="font-display text-3xl font-semibold leading-[1.08] tracking-[-0.02em] text-ink sm:text-4xl lg:text-[2.85rem]">
                {flavours.heading}
              </h2>
              <div className="space-y-2 text-sm leading-relaxed text-ink-secondary sm:text-base">
                {flavours.paragraphs.map((paragraph) => (
                  <p key={paragraph}>{paragraph}</p>
                ))}
              </div>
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
              <h3 className="font-display text-2xl font-semibold text-ink">
                {flavourCopy.heading}
              </h3>

              <div className="space-y-1.5 text-sm leading-relaxed text-ink-secondary">
                {flavourCopy.paragraphs.map((paragraph) => (
                  <p key={paragraph}>{paragraph}</p>
                ))}
              </div>

              <dl className="grid grid-cols-2 gap-x-4 gap-y-2 rounded-xl border border-border-subtle bg-surface/85 p-3.5 text-xs sm:grid-cols-3">
                {flavourCopy.details.map((detail) => (
                  <div key={detail.label}>
                    <dt className="font-medium text-ink-muted">{detail.label}</dt>
                    <dd className="font-semibold text-ink">{detail.value}</dd>
                  </div>
                ))}
              </dl>

              <PriceDisplay
                mrp={activeVariant.mrp}
                currency={activeVariant.currency}
                sellingPrice={activeVariant.sellingPrice}
                discountedPrice={activeVariant.discountedPrice}
                pricingStatus={activeVariant.pricingStatus}
                variantSlug={activeVariant.slug}
                flavour={activeVariant.flavour}
                compact
              />
            </div>

            <div className="pt-1">
              <ButtonLink
                href={`/products/${product.slug}?flavour=${activeVariant.slug}`}
                variant="primary"
                size="lg"
              >
                {flavourCopy.ctaLabel}
              </ButtonLink>
            </div>
          </div>
        </Container>
      </div>
    </section>
  );
}
