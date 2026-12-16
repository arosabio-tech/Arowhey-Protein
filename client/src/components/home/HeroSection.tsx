"use client";

import { motion } from "framer-motion";
import Image from "next/image";
import { ButtonLink } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { formatCurrency } from "@/lib/formatters";
import { EDITORIAL_MEDIA_SLOTS } from "@/lib/mediaSlots";
import { Product } from "@/types/product";

interface HeroSectionProps {
  product: Product;
}

export function HeroSection({ product }: HeroSectionProps) {
  const firstVariant = product.variants[0];
  const heroImageUrl =
    product.images[0]?.url ??
    firstVariant?.images[0]?.url ??
    EDITORIAL_MEDIA_SLOTS.heroChocolate;

  const isOfficialHero = Boolean(product.images[0]?.url || firstVariant?.images[0]?.url);

  return (
    <section className="relative overflow-hidden bg-light">
      {/* Desktop & Tablet Full-Bleed Hero Composition */}
      <div className="relative hidden md:flex md:min-h-[620px] lg:min-h-[700px] items-center">
        <Image
          src={heroImageUrl}
          alt={
            isOfficialHero
              ? product.name
              : "Editorial chocolate protein shake presentation for AROWHEY++"
          }
          fill
          priority
          sizes="100vw"
          className="object-cover object-right"
        />

        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-light/98 via-light/85 to-transparent lg:via-light/55"
        />

        <Container className="relative z-10 py-16 lg:py-20">
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: "easeOut" }}
            className="max-w-lg space-y-5"
          >
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-ink-secondary">
              {product.tagline || "AROWHEY++ — Protein for Every Body"}
            </p>

            <h1 className="font-display text-5xl font-semibold leading-[1.04] tracking-[-0.025em] text-ink lg:text-[3.4rem]">
              {product.name}
            </h1>

            <p className="max-w-md text-base leading-relaxed text-ink-secondary sm:text-[17px]">
              80% concentrated, pre-digested whey protein with enhanced pepsin, 9 essential amino acids, and essential vitamins &amp; minerals in 33.3 g single-serving sachets.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <ButtonLink
                href={`/products/${product.slug}`}
                variant="primary"
                size="lg"
                className="min-w-[230px]"
              >
                Explore AROWHEY++
              </ButtonLink>
              <ButtonLink href="/shop" variant="light" size="lg">
                View Shop
              </ButtonLink>
            </div>

            {firstVariant && (
              <p className="text-xs font-medium text-ink-secondary">
                {firstVariant.netWeight.value} {firstVariant.netWeight.unit} ({firstVariant.packaging.description}) · MRP{" "}
                {formatCurrency(firstVariant.mrp, firstVariant.currency)} · Selling price pending confirmation
              </p>
            )}
          </motion.div>
        </Container>
      </div>

      {/* Mobile Stacked Hero Composition (uncropped shake presentation) */}
      <div className="md:hidden bg-light">
        <Container className="pt-10 pb-6 space-y-4">
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-ink-secondary">
            {product.tagline || "AROWHEY++ — Protein for Every Body"}
          </p>

          <h1 className="font-display text-4xl font-semibold leading-[1.06] tracking-[-0.02em] text-ink">
            {product.name}
          </h1>

          <p className="text-sm leading-relaxed text-ink-secondary">
            80% concentrated, pre-digested whey protein with enhanced pepsin, 9 essential amino acids, and essential vitamins &amp; minerals in 33.3 g single-serving sachets.
          </p>

          <div className="flex flex-col gap-2.5 pt-1">
            <ButtonLink
              href={`/products/${product.slug}`}
              variant="primary"
              size="lg"
              className="w-full"
            >
              Explore AROWHEY++
            </ButtonLink>
            <ButtonLink href="/shop" variant="light" size="md" className="w-full">
              View Shop
            </ButtonLink>
          </div>

          {firstVariant && (
            <p className="text-[11px] font-medium text-ink-secondary">
              {firstVariant.netWeight.value} {firstVariant.netWeight.unit} ({firstVariant.packaging.description}) · MRP{" "}
              {formatCurrency(firstVariant.mrp, firstVariant.currency)} · Selling price pending confirmation
            </p>
          )}
        </Container>

        <div className="relative aspect-[16/10] w-full">
          <Image
            src={heroImageUrl}
            alt={
              isOfficialHero
                ? product.name
                : "Editorial chocolate protein shake presentation for AROWHEY++"
            }
            fill
            priority
            sizes="100vw"
            className="object-cover object-[76%_center]"
          />
        </div>
      </div>
    </section>
  );
}
