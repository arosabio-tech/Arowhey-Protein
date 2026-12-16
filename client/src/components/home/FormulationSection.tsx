"use client";

import { useState } from "react";
import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Product } from "@/types/product";

interface FormulationSectionProps {
  product: Product;
}

interface FormulationTab {
  id: string;
  label: string;
  heading: string;
  points: string[];
  rings: [string, string, string];
}

export function FormulationSection({ product }: FormulationSectionProps) {
  const proteinPerServing = product.nutritionalInfo.macronutrients.find((m) =>
    m.name.toLowerCase().includes("whey protein"),
  );
  const pepsinEntry = product.nutritionalInfo.otherComponents.find((c) =>
    c.name.toLowerCase().includes("pepsin"),
  );
  const colostrumEntry = product.nutritionalInfo.otherComponents.find((c) =>
    c.name.toLowerCase().includes("colostrum"),
  );

  const tabs: FormulationTab[] = [
    {
      id: "whey",
      label: "80% Concentrated Whey",
      heading: "Pre-Digested Whey Protein Foundation",
      points: [
        `Made with 80% concentrated whey protein supplying ${
          proteinPerServing
            ? `${proteinPerServing.perServing.value} ${proteinPerServing.perServing.unit} per ${product.nutritionalInfo.servingSize.value} ${product.nutritionalInfo.servingSize.unit} serving`
            : "13.33 g per 33.3 g serving"
        } (${proteinPerServing ? `${proteinPerServing.per100g.value} ${proteinPerServing.per100g.unit}` : "40 g"} per 100 g).`,
        "Pre-digested whey protein formulation designed to support everyday protein intake, muscle health, and recovery.",
        "Classified as a Dietary Health Supplement marketed by Arosa Biotech Private Limited.",
      ],
      rings: ["80% WHEY PROTEIN", "ENHANCED PEPSIN", "9 AMINO ACIDS"],
    },
    {
      id: "pepsin",
      label: "Enhanced Pepsin & Colostrum",
      heading: "Formulated with Pepsin & Colostrum",
      points: [
        `Features enhanced pepsin (${
          pepsinEntry
            ? `${pepsinEntry.per100g.value} ${pepsinEntry.per100g.unit} per 100 g · ${pepsinEntry.perServing.value} ${pepsinEntry.perServing.unit} per serving`
            : "15 mg per 100 g · 5 mg per serving"
        }) to support protein digestion and absorption.`,
        `Includes colostrum (${
          colostrumEntry
            ? `${colostrumEntry.per100g.value} ${colostrumEntry.per100g.unit} per 100 g · ${colostrumEntry.perServing.value} ${colostrumEntry.perServing.unit} per serving`
            : "50 mg per 100 g · 16.67 mg per serving"
        }).`,
        "Balanced with 2 g dietary fibre per 100 g (0.67 g per serving).",
      ],
      rings: ["ENHANCED PEPSIN", "COLOSTRUM", "DIETARY FIBRE"],
    },
    {
      id: "micronutrients",
      label: "Vitamins & Minerals",
      heading: "Essential Vitamins & Mineral Profile",
      points: [
        `Provides ${product.nutritionalInfo.vitamins.length} vitamins including Vitamin A, B1, B2, B3 (Niacinamide), B6, Folic Acid, B12, Vitamin C, and Vitamin D.`,
        `Provides ${product.nutritionalInfo.essentialMinerals.length} essential minerals including Tri Calcium Phosphate, Zinc Sulphate, Magnesium Sulphate, Potassium, and Sodium.`,
        "Calcium and vitamin D contribute to maintaining normal bone health, while B vitamins support normal energy metabolism.",
      ],
      rings: ["9 ESSENTIAL VITAMINS", "9 MINERALS", "CALCIUM + VIT D + ZINC"],
    },
    {
      id: "clean",
      label: "Sugar-Free & Sachets",
      heading: "Sugar-Free, Sweetener-Free & Single-Serving",
      points: [
        "0 g sugar per 100 g and 0 g sugar per 33.3 g serving, with a sweetener-free formulation.",
        "Whey is the source of 9 essential amino acids to complement daily nutritional needs.",
        "Packaged as 9 individual 33.3 g sachets (300 g net weight) — easy to carry and prepare with warm or plain water or milk.",
      ],
      rings: ["0 g SUGAR", "SWEETENER-FREE", "9 × 33.3 g SACHETS"],
    },
  ];

  const [activeId, setActiveId] = useState(tabs[0].id);
  const activeTab = tabs.find((t) => t.id === activeId) ?? tabs[0];

  return (
    <section id="formulation" className="bg-navy py-16 sm:py-24 border-t border-slate/40 text-inverse">
      <Container className="space-y-10">
        <SectionHeading
          align="center"
          tone="light"
          eyebrow="Product Formulation"
          title="Built Around Bioavailable Protein"
          description="Every scoop-free sachet combines 80% concentrated pre-digested whey protein, enhanced pepsin, 9 essential amino acids, vitamins, and minerals."
        />

        {/* Pill Tabs */}
        <div
          role="tablist"
          aria-label="Formulation pillars"
          className="flex flex-wrap items-center justify-center gap-2.5"
        >
          {tabs.map((tab) => {
            const isSelected = tab.id === activeTab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => setActiveId(tab.id)}
                className={`rounded-full px-5 py-2.5 text-sm font-medium transition-colors cursor-pointer ${
                  isSelected
                    ? "bg-primary text-navy font-semibold"
                    : "bg-slate text-inverse hover:bg-slate/80"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* 2-Column Synergy Visual + Fact List */}
        <div className="grid items-center gap-10 pt-4 lg:grid-cols-12">
          <div className="flex justify-center lg:col-span-6">
            <svg
              viewBox="0 0 420 340"
              role="img"
              aria-label={`Formulation diagram showing ${activeTab.rings.join(", ")}`}
              className="w-full max-w-[400px]"
            >
              <circle
                cx="145"
                cy="165"
                r="105"
                fill="none"
                stroke="var(--color-primary)"
                strokeWidth="4.5"
              />
              <circle
                cx="285"
                cy="108"
                r="76"
                fill="none"
                stroke="var(--color-light)"
                strokeWidth="4.5"
              />
              <circle
                cx="275"
                cy="235"
                r="82"
                fill="none"
                stroke="var(--color-primary)"
                strokeWidth="4.5"
              />
              <text
                x="145"
                y="168"
                textAnchor="middle"
                className="fill-inverse text-[11px] font-semibold tracking-[0.12em]"
              >
                {activeTab.rings[0]}
              </text>
              <text
                x="285"
                y="112"
                textAnchor="middle"
                className="fill-inverse text-[10px] font-semibold tracking-[0.12em]"
              >
                {activeTab.rings[1]}
              </text>
              <text
                x="275"
                y="238"
                textAnchor="middle"
                className="fill-inverse text-[10px] font-semibold tracking-[0.12em]"
              >
                {activeTab.rings[2]}
              </text>
            </svg>
          </div>

          <div className="space-y-4 lg:col-span-6">
            <h3 className="font-display text-2xl font-semibold text-inverse sm:text-3xl">
              {activeTab.heading}
            </h3>
            <ul className="space-y-3.5 text-base leading-relaxed text-light/90">
              {activeTab.points.map((point) => (
                <li key={point} className="flex items-start gap-3">
                  <span className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
                  <span>{point}</span>
                </li>
              ))}
            </ul>

            <div className="pt-3 flex flex-wrap gap-2">
              {product.features.slice(0, 6).map((feature) => (
                <span
                  key={feature}
                  className="rounded-full border border-light/30 px-3 py-1 text-xs font-medium text-light"
                >
                  {feature}
                </span>
              ))}
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
