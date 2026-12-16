import { IngredientsSection } from "@/components/product/IngredientsSection";
import { SafetyInformation } from "@/components/product/SafetyInformation";
import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Product } from "@/types/product";

interface IngredientsQualitySectionProps {
  product: Product;
}

export function IngredientsQualitySection({ product }: IngredientsQualitySectionProps) {
  const qualityPillars = [
    "Sugar-Free",
    "Sweetener-Free",
    "80% Concentrated Whey",
    "Pre-Digested Protein",
    "Enhanced Pepsin",
    "9 Essential Amino Acids",
    "Single-Serving Sachets",
    `FSSAI ${product.certificationsAndManufacturer.fssaiLicenseNumber}`,
  ];

  return (
    <div id="quality">
      {/* Slate Blue Free-From / Quality Marquee Strip */}
      <section className="overflow-hidden border-b border-border-subtle bg-slate py-5 text-inverse">
        <div className="animate-marquee items-center gap-8 px-4">
          {[...qualityPillars, ...qualityPillars].map((item, idx) => (
            <span
              key={`${item}-${idx}`}
              className="flex shrink-0 items-center gap-6 text-sm font-medium tracking-wide"
            >
              <span>{item}</span>
              <span aria-hidden="true" className="text-primary">
                ·
              </span>
            </span>
          ))}
        </div>
      </section>

      {/* Ingredients & Quality Details */}
      <section className="bg-surface py-16 sm:py-20">
        <Container className="space-y-12">
          <SectionHeading
            eyebrow="Ingredients & Quality"
            title="Full Ingredient Disclosure & Regulatory Details"
            description="Marketed by Arosa Biotech Private Limited and manufactured by Srijan Lifesciences Pvt. Ltd."
          />

          <IngredientsSection ingredients={product.ingredients} />

          <SafetyInformation
            safetyInformation={product.safetyInformation}
            storageInstructions={product.storageInstructions}
            ageSuitability={product.ageSuitability}
            certificationsAndManufacturer={product.certificationsAndManufacturer}
          />
        </Container>
      </section>
    </div>
  );
}
