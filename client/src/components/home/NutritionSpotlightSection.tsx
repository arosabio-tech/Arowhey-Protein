import Image from "next/image";
import { NutritionTable } from "@/components/product/NutritionTable";
import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { EDITORIAL_MEDIA_SLOTS } from "@/lib/mediaSlots";
import { Product } from "@/types/product";

interface NutritionSpotlightSectionProps {
  product: Product;
}

export function NutritionSpotlightSection({ product }: NutritionSpotlightSectionProps) {
  const protein = product.nutritionalInfo.macronutrients.find((m) =>
    m.name.toLowerCase().includes("whey protein"),
  );
  const sugar = product.nutritionalInfo.macronutrients.find(
    (m) => m.name.toLowerCase() === "sugar",
  );
  const micronutrientCount =
    product.nutritionalInfo.vitamins.length +
    product.nutritionalInfo.essentialMinerals.length;

  const stats = [
    {
      value: protein
        ? `${protein.perServing.value}${protein.perServing.unit}`
        : "13.33g",
      label: "Whey Protein\nPer Serving",
    },
    {
      value: sugar ? `${sugar.perServing.value}${sugar.perServing.unit}` : "0g",
      label: "Added Sugar\nFormulation",
    },
    {
      value: `${micronutrientCount}`,
      label: "Vitamins &\nMinerals",
    },
    {
      value: `${product.nutritionalInfo.servingSize.value}${product.nutritionalInfo.servingSize.unit}`,
      label: "Single-Serving\nSachet",
    },
  ];

  return (
    <div id="nutrition">
      {/* Studio Flat-Lay Spotlight */}
      <section className="relative overflow-hidden bg-surface">
        <div className="relative min-h-[500px] sm:min-h-[560px] flex items-center">
          <Image
            src={EDITORIAL_MEDIA_SLOTS.ingredientsFlatlay}
            alt="Natural protein powder, cacao nibs, saffron strands, green cardamom pods, and milk"
            fill
            sizes="100vw"
            className="object-cover object-left"
          />

          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-l from-surface/98 via-surface/88 to-transparent lg:via-surface/65"
          />

          <Container className="relative z-10 py-16 sm:py-20">
            <div className="ml-auto max-w-xl space-y-6 text-left lg:text-center">
              <div className="space-y-3">
                <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-ink-secondary">
                  Transparent Label Data
                </p>
                <h2 className="font-display text-3xl font-semibold leading-[1.08] tracking-[-0.02em] text-ink sm:text-4xl lg:text-[2.85rem]">
                  Complete Nutrition Per Serving &amp; Per 100 g
                </h2>
                <p className="text-base leading-relaxed text-ink-secondary">
                  {product.nutritionalInfo.rdaNote}
                </p>
              </div>

              {/* Vertical Hairline-Separated Macro Callouts */}
              <div className="grid grid-cols-2 gap-y-5 divide-border-strong pt-2 sm:grid-cols-4 sm:divide-x">
                {stats.map((stat) => (
                  <div key={stat.label} className="px-3 text-center">
                    <p className="font-display text-3xl font-semibold text-ink sm:text-[2.1rem]">
                      {stat.value}
                    </p>
                    <p className="mt-1 whitespace-pre-line text-xs leading-snug text-ink-secondary">
                      {stat.label}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </Container>
        </div>
      </section>

      {/* Full Structured Nutrition Facts Tables */}
      <section className="bg-light py-16 sm:py-20 border-b border-border-subtle">
        <Container className="space-y-10">
          <SectionHeading
            eyebrow="Nutrition Facts"
            title="Macronutrients, Vitamins, Minerals & Other Components"
            description="All figures and units preserved verbatim from the supplied product label."
          />
          <NutritionTable nutritionalInfo={product.nutritionalInfo} />
        </Container>
      </section>
    </div>
  );
}
