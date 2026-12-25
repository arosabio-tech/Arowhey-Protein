import { Droplets, Dna, FlaskConical, Package, ShieldCheck, Sparkles } from "lucide-react";
import { HOMEPAGE_CONTENT } from "@/data/homepageContent";

export function NutritionalHighlightsStrip() {
  const icons = [Dna, Sparkles, ShieldCheck, FlaskConical, Droplets, Package];
  const items = HOMEPAGE_CONTENT.everydayNutrition.highlights.map((label, idx) => ({
    icon: icons[idx % icons.length],
    label,
  }));

  const repeatedItems = [...items, ...items];

  return (
    <section
      aria-label="Nutritional highlights"
      className="overflow-hidden border-y border-slate/40 bg-navy py-5 text-inverse"
    >
      <div className="animate-marquee items-center gap-10 px-4">
        {repeatedItems.map((item, idx) => {
          const Icon = item.icon;
          return (
            <div
              key={`${item.label}-${idx}`}
              className="flex shrink-0 items-center gap-2.5 text-sm font-semibold tracking-wide"
            >
              <Icon className="h-4 w-4 text-primary" aria-hidden="true" />
              <span>{item.label}</span>
              <span aria-hidden="true" className="ml-6 text-primary/60">
                ·
              </span>
            </div>
          );
        })}
      </div>
    </section>
  );
}
