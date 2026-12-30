import { Check } from "lucide-react";
import Image from "next/image";
import { ButtonLink } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { HOMEPAGE_CONTENT } from "@/data/homepageContent";
import { EDITORIAL_MEDIA_SLOTS } from "@/lib/mediaSlots";
import { Product } from "@/types/product";

interface BenefitsSplitSectionProps {
  product: Product;
}

export function BenefitsSplitSection({ product }: BenefitsSplitSectionProps) {
  const { everydayNutrition, dailyRitual, targetedNutrition } = HOMEPAGE_CONTENT;

  return (
    <div id="benefits">
      {/* Section 3: Everyday Protein Nutrition Section */}
      <section className="grid lg:grid-cols-2 bg-surface">
        <div className="flex items-center py-16 px-4 sm:px-8 lg:px-16 xl:px-24">
          <div className="max-w-xl space-y-5">
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-ink-secondary">
              {everydayNutrition.smallHeading}
            </p>
            <h2 className="font-display text-3xl font-semibold leading-[1.08] tracking-[-0.02em] text-ink sm:text-4xl lg:text-[2.75rem]">
              {everydayNutrition.heading}
            </h2>
            <div className="space-y-3 text-base leading-relaxed text-ink-secondary">
              {everydayNutrition.paragraphs.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </div>
            <ul className="flex flex-wrap gap-2 pt-1" aria-label="Key Highlights">
              {everydayNutrition.highlights.map((highlight) => (
                <li
                  key={highlight}
                  className="rounded-full bg-light px-3.5 py-1 text-xs font-medium text-ink"
                >
                  {highlight}
                </li>
              ))}
            </ul>
            <div className="pt-2">
              <ButtonLink href={`/products/${product.slug}`} variant="primary" size="md">
                {everydayNutrition.ctaLabel}
              </ButtonLink>
            </div>
          </div>
        </div>

        <div className="relative min-h-[380px] sm:min-h-[460px] lg:min-h-[560px]">
          <Image
            src={EDITORIAL_MEDIA_SLOTS.homepageEverydayProtein}
            alt="Pouring an AROWHEY++ Chocolate 33g whey protein sachet into a glass of milk"
            fill
            sizes="(max-width: 1024px) 100vw, 50vw"
            className="object-cover object-center"
          />
        </div>
      </section>

      {/* Section 4: A Better Daily Protein Ritual */}
      <section className="grid lg:grid-cols-2">
        <div className="grid grid-cols-2 gap-1.5 bg-light p-1.5 lg:p-0 lg:gap-2">
          <div className="relative min-h-[340px] sm:min-h-[646px] lg:min-h-[560px] col-span-1">
            <Image
              src={EDITORIAL_MEDIA_SLOTS.homepageDailyRitualMain}
              alt="Multi-generation family enjoying whey protein drinks with AROWHEY++ Kesar Elaichi and Chocolate 300g packs"
              fill
              sizes="(max-width: 1024px) 50vw, 25vw"
              className="object-cover object-[center_46%]"
            />
          </div>
          <div className="grid grid-rows-2 gap-1.5 lg:gap-2">
            <div className="relative min-h-[165px] sm:min-h-[320px] lg:min-h-[225px]">
              <Image
                src={EDITORIAL_MEDIA_SLOTS.homepageDailyRitualChocolate}
                alt="AROWHEY++ Chocolate 33g sachet beside a glass of blended chocolate whey protein shake"
                fill
                sizes="(max-width: 1024px) 50vw, 25vw"
                className="object-cover object-[center_45%]"
              />
            </div>
            <div className="relative min-h-[165px] sm:min-h-[225px]">
              <Image
                src={EDITORIAL_MEDIA_SLOTS.homepageDailyRitualKesar}
                alt="Opened AROWHEY++ Kesar Elaichi 33g sachet held over a glass of milk with saffron strands and green cardamom pods"
                fill
                sizes="(max-width: 1024px) 50vw, 25vw"
                className="object-cover object-[center_35%]"
              />
            </div>
          </div>
        </div>

        <div className="flex items-center bg-navy px-6 py-16 text-inverse sm:px-12 lg:px-16 xl:px-20">
          <div className="max-w-lg space-y-6">
            <h2 className="font-display text-3xl font-semibold leading-[1.08] tracking-[-0.02em] text-inverse sm:text-4xl lg:text-[2.75rem]">
              {dailyRitual.heading}
            </h2>

            <div className="space-y-3 text-sm leading-relaxed text-light/90 sm:text-base">
              {dailyRitual.paragraphs.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </div>

            <ul className="space-y-4">
              {dailyRitual.benefits.map((benefit) => (
                <li key={benefit.title} className="flex items-start gap-3.5">
                  <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary text-navy">
                    <Check className="h-3.5 w-3.5 stroke-[2.5]" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="text-base font-semibold text-inverse">{benefit.title}</p>
                    <p className="mt-0.5 text-sm leading-relaxed text-light/85">
                      {benefit.description}
                    </p>
                  </div>
                </li>
              ))}
            </ul>

            <div className="pt-2">
              <ButtonLink href={`/products/${product.slug}`} variant="light" size="lg">
                {dailyRitual.ctaLabel}
              </ButtonLink>
            </div>
          </div>
        </div>
      </section>

      {/* Section 5: Targeted Nutrition Across Every Serving */}
      <section className="bg-light py-16 sm:py-20">
        <Container className="space-y-12">
          <SectionHeading
            eyebrow={targetedNutrition.smallHeading}
            title={targetedNutrition.heading}
            description={targetedNutrition.description}
          />

          <div className="grid gap-x-10 gap-y-8 sm:grid-cols-2 lg:grid-cols-4">
            {targetedNutrition.items.map((item) => (
              <article
                key={item.number}
                className="border-t border-border-strong pt-5 space-y-2"
              >
                <span className="font-mono text-xs font-semibold text-ink-secondary">
                  {item.number}
                </span>
                <h3 className="font-display text-xl font-semibold text-ink">
                  {item.title}
                </h3>
                <p className="text-sm leading-relaxed text-ink-secondary">
                  {item.description}
                </p>
              </article>
            ))}
          </div>

          <div className="pt-2">
            <ButtonLink href="/#nutrition" variant="primary" size="md">
              {targetedNutrition.ctaLabel}
            </ButtonLink>
          </div>
        </Container>
      </section>
    </div>
  );
}
