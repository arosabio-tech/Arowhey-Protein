"use client";

import { motion } from "framer-motion";
import Image from "next/image";
import { ButtonLink } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { HOMEPAGE_CONTENT } from "@/data/homepageContent";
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
    EDITORIAL_MEDIA_SLOTS.homepageHero;

  const isOfficialHero = Boolean(product.images[0]?.url || firstVariant?.images[0]?.url);
  const { hero } = HOMEPAGE_CONTENT;

  return (
    <section className="relative overflow-hidden bg-light">
      {/* Desktop Full-Bleed Hero Composition (lg+) */}
      <div className="relative hidden lg:flex lg:min-h-[680px] xl:min-h-[720px] items-center">
        <Image
          src={heroImageUrl}
          alt={
            isOfficialHero
              ? hero.heading
              : "AROWHEY++ Sugar-Free Whey Protein Powder Chocolate and Kesar Elaichi 300g packs and 33g sachets"
          }
          fill
          priority
          sizes="100vw"
          className="object-cover object-right-bottom"
        />

        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-light via-light/92 via-[38%] to-transparent"
        />

        <Container className="relative z-10 py-16 lg:py-20">
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: "easeOut" }}
            className="max-w-md space-y-5"
          >
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-ink-secondary">
              {hero.smallHeading}
            </p>

            <h1 className="font-display text-5xl font-semibold leading-[1.04] tracking-[-0.025em] text-ink lg:text-[3.15rem] xl:max-w-[410px]">
              {hero.heading}
            </h1>

            <div className="max-w-md space-y-3 text-base leading-relaxed text-ink-secondary sm:text-[17px]">
              {hero.paragraphs.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <ButtonLink
                href={`/products/${product.slug}`}
                variant="primary"
                size="lg"
                className="min-w-[230px]"
              >
                {hero.primaryCta}
              </ButtonLink>
              <ButtonLink href="/shop" variant="light" size="lg">
                {hero.secondaryCta}
              </ButtonLink>
            </div>

            <p className="text-xs font-medium text-ink-secondary">
              {hero.highlights}
            </p>
          </motion.div>
        </Container>
      </div>

      {/* Tablet & Mobile Stacked Hero Composition (uncropped pack presentation) */}
      <div className="lg:hidden bg-light">
        <Container className="pt-10 pb-6 space-y-4">
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-ink-secondary">
            {hero.smallHeading}
          </p>

          <h1 className="font-display text-4xl font-semibold leading-[1.06] tracking-[-0.02em] text-ink">
            {hero.heading}
          </h1>

          <div className="space-y-2.5 text-sm leading-relaxed text-ink-secondary">
            {hero.paragraphs.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>

          <div className="flex flex-col gap-2.5 pt-1">
            <ButtonLink
              href={`/products/${product.slug}`}
              variant="primary"
              size="lg"
              className="w-full"
            >
              {hero.primaryCta}
            </ButtonLink>
            <ButtonLink href="/shop" variant="light" size="md" className="w-full">
              {hero.secondaryCta}
            </ButtonLink>
          </div>

          <p className="text-[11px] font-medium text-ink-secondary">
            {hero.highlights}
          </p>
        </Container>

        <div className="relative aspect-[16/9] w-full">
          <Image
            src={heroImageUrl}
            alt={
              isOfficialHero
                ? hero.heading
                : "AROWHEY++ Sugar-Free Whey Protein Powder Chocolate and Kesar Elaichi 300g packs and 33g sachets"
            }
            fill
            priority
            sizes="100vw"
            className="object-cover object-right-bottom"
          />
        </div>
      </div>
    </section>
  );
}
