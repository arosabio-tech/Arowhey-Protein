interface FeatureCardsProps {
  features: string[];
}

export function FeatureCards({ features }: FeatureCardsProps) {
  return (
    <div className="grid gap-x-8 gap-y-6 sm:grid-cols-2 lg:grid-cols-5">
      {features.map((feature, index) => (
        <div
          key={feature}
          className="border-t border-border-strong pt-4 space-y-2"
        >
          <span className="font-mono text-xs font-semibold text-ink-secondary">
            {String(index + 1).padStart(2, "0")}
          </span>
          <p className="text-sm font-medium leading-snug text-ink">{feature}</p>
        </div>
      ))}
    </div>
  );
}
