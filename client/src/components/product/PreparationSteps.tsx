import { ServingRecommendations } from "@/types/product";

interface PreparationStepsProps {
  steps: string[];
  servingRecommendations?: ServingRecommendations;
}

export function PreparationSteps({
  steps,
  servingRecommendations,
}: PreparationStepsProps) {
  return (
    <div className="space-y-6">
      <div className="grid gap-x-8 gap-y-6 sm:grid-cols-2 lg:grid-cols-5">
        {steps.map((step, index) => (
          <div
            key={step}
            className="border-t-2 border-navy bg-surface p-5 space-y-3"
          >
            <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-navy font-mono text-xs font-semibold text-inverse">
              {index + 1}
            </span>
            <p className="text-sm leading-relaxed text-ink">{step}</p>
          </div>
        ))}
      </div>

      {servingRecommendations && (
        <div className="border-l-2 border-primary bg-surface px-5 py-4">
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-ink-secondary">
            Recommended Usage
          </p>
          <p className="mt-1 text-sm leading-relaxed text-ink-secondary">
            {servingRecommendations.recommendedUsage}
          </p>
        </div>
      )}
    </div>
  );
}
