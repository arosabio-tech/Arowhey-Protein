import { Droplets, Dna, FlaskConical, Package, ShieldCheck, Sparkles } from "lucide-react";
import { Product } from "@/types/product";

interface NutritionalHighlightsStripProps {
  product: Product;
}

export function NutritionalHighlightsStrip({ product }: NutritionalHighlightsStripProps) {
  const proteinEntry = product.nutritionalInfo.macronutrients.find((m) =>
    m.name.toLowerCase().includes("whey protein"),
  );
  const pepsinEntry = product.nutritionalInfo.otherComponents.find((c) =>
    c.name.toLowerCase().includes("pepsin"),
  );

  const items = [
    {
      icon: Dna,
      label: `${
        proteinEntry
          ? `${proteinEntry.perServing.value} ${proteinEntry.perServing.unit}`
          : "13.33 g"
      } Whey Protein`,
    },
    {
      icon: Sparkles,
      label: "9 Essential Amino Acids",
    },
    {
      icon: ShieldCheck,
      label: `${product.nutritionalInfo.vitamins.length} Essential Vitamins`,
    },
    {
      icon: FlaskConical,
      label: `${product.nutritionalInfo.essentialMinerals.length} Essential Minerals`,
    },
    {
      icon: Droplets,
      label: pepsinEntry
        ? `Pepsin (${pepsinEntry.perServing.value} ${pepsinEntry.perServing.unit}/serving)`
        : "Enhanced Pepsin",
    },
    {
      icon: Package,
      label: "Sugar-Free · Sweetener-Free",
    },
  ];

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
