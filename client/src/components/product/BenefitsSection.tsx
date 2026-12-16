import { ProductBenefit } from "@/types/product";

interface BenefitsSectionProps {
  benefits: ProductBenefit[];
}

export function BenefitsSection({ benefits }: BenefitsSectionProps) {
  return (
    <div className="grid gap-x-10 gap-y-8 sm:grid-cols-2 lg:grid-cols-4">
      {benefits.map((benefit, index) => (
        <article
          key={benefit.title}
          className="border-t border-border-strong pt-5 space-y-2"
        >
          <span className="font-mono text-xs font-semibold text-ink-secondary">
            {String(index + 1).padStart(2, "0")}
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
  );
}
