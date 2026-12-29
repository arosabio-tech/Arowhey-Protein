import Image from "next/image";
import { ButtonLink } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { HOMEPAGE_CONTENT } from "@/data/homepageContent";
import { EDITORIAL_MEDIA_SLOTS } from "@/lib/mediaSlots";
import { Product } from "@/types/product";

interface PreparationShowcaseProps {
  product: Product;
}

export function PreparationShowcase({ product }: PreparationShowcaseProps) {
  const { preparation } = HOMEPAGE_CONTENT;

  const stepMedia = [
    {
      image: EDITORIAL_MEDIA_SLOTS.homepagePrepStep1,
      alt: "Hand holding a glass of warm milk beside an AROWHEY++ Chocolate 33g sachet",
    },
    {
      image: EDITORIAL_MEDIA_SLOTS.homepagePrepStep2,
      alt: "Emptying one 33.3g AROWHEY++ Chocolate sachet into a glass of milk",
    },
    {
      image: EDITORIAL_MEDIA_SLOTS.homepagePrepStep3,
      alt: "Stirring AROWHEY++ chocolate whey protein thoroughly with a spoon until dissolved",
    },
  ];

  return (
    <section id="prepare" className="bg-surface py-16 sm:py-20 border-b border-border-subtle">
      <Container>
        <div className="grid items-center gap-10 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-4">
            <h2 className="font-display text-3xl font-semibold leading-[1.08] tracking-[-0.02em] text-ink sm:text-4xl lg:text-[2.65rem]">
              {preparation.heading}
            </h2>
            <p className="text-base leading-relaxed text-ink-secondary">
              {preparation.intro}
            </p>
            <div className="rounded-xl border border-border-subtle bg-light/65 p-3.5 text-sm leading-relaxed text-ink-secondary">
              <p className="font-semibold text-ink">{preparation.usageLabel}</p>
              <p className="mt-1">{preparation.usageText}</p>
            </div>
            <div className="pt-1">
              <ButtonLink
                href={`/products/${product.slug}`}
                variant="primary"
                size="lg"
                className="w-full sm:w-auto"
              >
                {preparation.ctaLabel}
              </ButtonLink>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-6 sm:grid-cols-3 sm:gap-5 lg:col-span-8">
            {preparation.steps.map((item, idx) => (
              <div key={item.stepTitle} className="space-y-2.5">
                <div className="relative aspect-square w-full overflow-hidden rounded-sm bg-light">
                  <Image
                    src={stepMedia[idx].image}
                    alt={stepMedia[idx].alt}
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 33vw, 22vw"
                    className="object-cover"
                  />
                </div>
                <h3 className="text-sm font-semibold text-ink">{item.stepTitle}</h3>
                <p className="text-xs leading-relaxed text-ink-secondary sm:text-sm">
                  {item.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </Container>
    </section>
  );
}
