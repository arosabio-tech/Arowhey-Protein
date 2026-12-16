import { Check } from "lucide-react";
import Image from "next/image";
import { ButtonLink } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { EDITORIAL_MEDIA_SLOTS } from "@/lib/mediaSlots";
import { Product } from "@/types/product";

interface BenefitsSplitSectionProps {
  product: Product;
}

export function BenefitsSplitSection({ product }: BenefitsSplitSectionProps) {
  const descriptionParagraphs = product.description
    .split("\n\n")
    .map((paragraph) => paragraph.trim())
    .filter(Boolean);

  const highlightBenefits = product.benefits.slice(0, 5);

  return (
    <div id="benefits">
      {/* Band A: 50/50 Editorial Product Intro (White + Full-Bleed Sachet/Pour Photo) */}
      <section className="grid lg:grid-cols-2 bg-surface">
        <div className="flex items-center py-16 px-4 sm:px-8 lg:px-16 xl:px-24">
          <div className="max-w-xl space-y-5">
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-ink-secondary">
              {product.category}
            </p>
            <h2 className="font-display text-3xl font-semibold leading-[1.08] tracking-[-0.02em] text-ink sm:text-4xl lg:text-[2.75rem]">
              Everyday protein nutrition, pre-digested for daily routine
            </h2>
            <div className="space-y-3 text-base leading-relaxed text-ink-secondary">
              {descriptionParagraphs.slice(0, 2).map((paragraph, idx) => (
                <p key={idx}>{paragraph}</p>
              ))}
            </div>
            <div className="flex flex-wrap gap-2 pt-1">
              {product.productTypes.map((type) => (
                <span
                  key={type}
                  className="rounded-full bg-light px-3.5 py-1 text-xs font-medium text-ink"
                >
                  {type}
                </span>
              ))}
            </div>
            <div className="pt-2">
              <ButtonLink href={`/products/${product.slug}`} variant="primary" size="md">
                Explore Full Details
              </ButtonLink>
            </div>
          </div>
        </div>

        <div className="relative min-h-[380px] sm:min-h-[460px] lg:min-h-[560px]">
          <Image
            src={EDITORIAL_MEDIA_SLOTS.prepStep2}
            alt="Preparing whey protein drink with fresh milk in a glass"
            fill
            sizes="(max-width: 1024px) 100vw, 50vw"
            className="object-cover"
          />
        </div>
      </section>

      {/* Band B: 50/50 Photo Collage + Deep Navy Benefits Panel */}
      <section className="grid lg:grid-cols-2">
        <div className="grid grid-cols-2 gap-1.5 bg-light p-1.5 lg:p-0 lg:gap-2">
          <div className="relative min-h-[300px] sm:min-h-[420px] lg:min-h-[560px] col-span-1">
            <Image
              src={EDITORIAL_MEDIA_SLOTS.benefitsRitual}
              alt="Adult enjoying a daily whey protein shake in sunlit living space"
              fill
              sizes="(max-width: 1024px) 50vw, 25vw"
              className="object-cover"
            />
          </div>
          <div className="grid grid-rows-2 gap-1.5 lg:gap-2">
            <div className="relative min-h-[145px] sm:min-h-[205px]">
              <Image
                src={EDITORIAL_MEDIA_SLOTS.prepStep1}
                alt="Single-serving sachet opened over glass"
                fill
                sizes="(max-width: 1024px) 50vw, 25vw"
                className="object-cover"
              />
            </div>
            <div className="relative min-h-[145px] sm:min-h-[205px]">
              <Image
                src={EDITORIAL_MEDIA_SLOTS.prepStep3}
                alt="Blended chocolate protein drink ready to serve"
                fill
                sizes="(max-width: 1024px) 50vw, 25vw"
                className="object-cover"
              />
            </div>
          </div>
        </div>

        <div className="flex items-center bg-navy px-6 py-16 text-inverse sm:px-12 lg:px-16 xl:px-20">
          <div className="max-w-lg space-y-6">
            <h2 className="font-display text-3xl font-semibold leading-[1.08] tracking-[-0.02em] text-inverse sm:text-4xl lg:text-[2.75rem]">
              A Better Daily Protein Ritual
            </h2>

            <ul className="space-y-4">
              {highlightBenefits.map((benefit) => (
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
                Discover AROWHEY++
              </ButtonLink>
            </div>
          </div>
        </div>
      </section>

      {/* Band C: Complete Supplied Benefits Editorial Grid (Ice Blue Surface, Hairline Rules) */}
      <section className="bg-light py-16 sm:py-20">
        <Container className="space-y-12">
          <SectionHeading
            eyebrow="Supplied Benefits & Features"
            title="Targeted Nutrition Across Every Serving"
            description="Every benefit and key feature below is preserved directly from the client-supplied formulation profile."
          />

          <div className="grid gap-x-10 gap-y-8 sm:grid-cols-2 lg:grid-cols-4">
            {product.benefits.map((benefit, idx) => (
              <article
                key={benefit.title}
                className="border-t border-border-strong pt-5 space-y-2"
              >
                <span className="font-mono text-xs font-semibold text-ink-secondary">
                  {String(idx + 1).padStart(2, "0")}
                </span>
                <h3 className="font-display text-xl font-semibold text-ink">
                  {benefit.title}
                </h3>
                <p className="text-sm leading-relaxed text-ink-secondary">
                  {benefit.description}
                </p>
              </article>
            ))}
          </div>
        </Container>
      </section>
    </div>
  );
}
