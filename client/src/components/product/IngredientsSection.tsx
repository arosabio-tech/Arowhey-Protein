import { ProductIngredients } from "@/types/product";

interface IngredientsSectionProps {
  ingredients: ProductIngredients;
}

export function IngredientsSection({ ingredients }: IngredientsSectionProps) {
  return (
    <div className="border-t-2 border-navy bg-surface p-6 sm:p-8">
      <div className="flex flex-wrap items-baseline justify-between gap-3 border-b border-border-subtle pb-4">
        <h3 className="font-display text-2xl font-semibold text-ink">
          Key Ingredients &amp; Nutritional Components
        </h3>
        <span className="font-mono text-xs font-medium text-ink-secondary">
          {ingredients.items.length} listed components
        </span>
      </div>

      <div className="mt-5 flex flex-wrap gap-2">
        {ingredients.items.map((item) => (
          <span
            key={item}
            className="rounded-full bg-light border border-border-subtle px-3.5 py-1.5 text-xs font-medium text-ink"
          >
            {item}
          </span>
        ))}
      </div>

      {ingredients.additionalNote && (
        <p className="mt-6 border-t border-border-subtle pt-4 text-sm text-ink-secondary">
          <span className="font-semibold text-ink">Additional information: </span>
          {ingredients.additionalNote}
        </p>
      )}
    </div>
  );
}
