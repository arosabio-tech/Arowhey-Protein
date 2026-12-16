import Image from "next/image";
import { ButtonLink } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { EDITORIAL_MEDIA_SLOTS } from "@/lib/mediaSlots";
import { Product } from "@/types/product";

interface PreparationShowcaseProps {
  product: Product;
}

export function PreparationShowcase({ product }: PreparationShowcaseProps) {
  const prepVisuals = [
    {
      step: "1. Take one 33.3 g sachet",
      detail: product.preparationInstructions[0] || "Take one sachet (33.3 g) of AROWHEY++ per serving.",
      image: EDITORIAL_MEDIA_SLOTS.prepStep1,
      alt: "Opening a single-serving 33.3 g sachet over a glass",
    },
    {
      step: "2. Mix with warm or plain water or milk",
      detail: product.preparationInstructions[2] || "Mix with warm or plain water or milk, as preferred.",
      image: EDITORIAL_MEDIA_SLOTS.prepStep2,
      alt: "Pouring milk into protein powder in a glass",
    },
    {
      step: "3. Stir or shake until dissolved",
      detail:
        product.preparationInstructions[3] ||
        "Stir or shake thoroughly until completely dissolved.",
      image: EDITORIAL_MEDIA_SLOTS.prepStep3,
      alt: "Smoothly mixed protein shake ready to enjoy",
    },
  ];

  return (
    <section id="prepare" className="bg-surface py-16 sm:py-20 border-b border-border-subtle">
      <Container>
        <div className="grid items-center gap-10 lg:grid-cols-12">
          <div className="space-y-5 lg:col-span-4">
            <h2 className="font-display text-3xl font-semibold leading-[1.08] tracking-[-0.02em] text-ink sm:text-4xl lg:text-[2.65rem]">
              Three Simple Steps to Prepare
            </h2>
            <p className="text-base leading-relaxed text-ink-secondary">
              {product.servingRecommendations.recommendedUsage}
            </p>
            <div className="pt-1">
              <ButtonLink
                href={`/products/${product.slug}`}
                variant="primary"
                size="lg"
                className="w-full sm:w-auto"
              >
                See Full Directions
              </ButtonLink>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3 sm:gap-5 lg:col-span-8">
            {prepVisuals.map((item) => (
              <div key={item.step} className="space-y-2.5">
                <div className="relative aspect-square w-full overflow-hidden rounded-sm bg-light">
                  <Image
                    src={item.image}
                    alt={item.alt}
                    fill
                    sizes="(max-width: 1024px) 33vw, 22vw"
                    className="object-cover"
                  />
                </div>
                <p className="text-xs font-semibold text-ink sm:text-sm">{item.step}</p>
                <p className="hidden text-xs leading-relaxed text-ink-secondary sm:block">
                  {item.detail}
                </p>
              </div>
            ))}
          </div>
        </div>
      </Container>
    </section>
  );
}
