"use client";

import { useState } from "react";
import { ButtonLink } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { HOMEPAGE_CONTENT } from "@/data/homepageContent";
import { Product } from "@/types/product";

interface FormulationSectionProps {
  product: Product;
}

export function FormulationSection({ product }: FormulationSectionProps) {
  const { formulation } = HOMEPAGE_CONTENT;
  const [activeId, setActiveId] = useState<string>(formulation.pillars[0].id);
  const activePillar =
    formulation.pillars.find((pillar) => pillar.id === activeId) ??
    formulation.pillars[0];

  return (
    <section
      id="formulation"
      className="bg-navy py-16 sm:py-24 border-t border-slate/40 text-inverse"
    >
      <Container className="space-y-10">
        <div className="mx-auto max-w-3xl space-y-4 text-center">
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-primary">
            {formulation.smallHeading}
          </p>
          <h2 className="font-display text-3xl font-semibold leading-[1.08] tracking-[-0.02em] text-inverse sm:text-4xl lg:text-[2.75rem]">
            {formulation.heading}
          </h2>
          <div className="space-y-2.5 text-base leading-relaxed text-light/90 sm:text-[17px]">
            {formulation.paragraphs.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>
        </div>

        {/* Pill Tabs */}
        <div
          role="tablist"
          aria-label="Formulation pillars"
          className="flex flex-wrap items-center justify-center gap-2.5"
        >
          {formulation.pillars.map((pillar) => {
            const isSelected = pillar.id === activePillar.id;
            return (
              <button
                key={pillar.id}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => setActiveId(pillar.id)}
                className={`rounded-full px-4 py-2 text-xs sm:text-sm font-medium transition-colors cursor-pointer ${
                  isSelected
                    ? "bg-primary text-navy font-semibold"
                    : "bg-slate text-inverse hover:bg-slate/80"
                }`}
              >
                {pillar.tabLabel}
              </button>
            );
          })}
        </div>

        {/* 2-Column Synergy Visual + Complete Formula List */}
        <div className="grid items-center gap-10 pt-4 lg:grid-cols-12">
          <div className="flex justify-center lg:col-span-5">
            <svg
              viewBox="0 0 420 340"
              role="img"
              aria-label={`Formulation diagram showing ${activePillar.rings.join(", ")}`}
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
                {activePillar.rings[0]}
              </text>
              <text
                x="285"
                y="112"
                textAnchor="middle"
                className="fill-inverse text-[10px] font-semibold tracking-[0.12em]"
              >
                {activePillar.rings[1]}
              </text>
              <text
                x="275"
                y="238"
                textAnchor="middle"
                className="fill-inverse text-[10px] font-semibold tracking-[0.12em]"
              >
                {activePillar.rings[2]}
              </text>
            </svg>
          </div>

          <div className="space-y-5 lg:col-span-7">
            <ul className="space-y-3.5 text-sm leading-relaxed text-light/90 sm:text-base">
              {formulation.pillars.map((pillar) => {
                const isHighlighted = pillar.id === activePillar.id;
                return (
                  <li
                    key={pillar.id}
                    className={`rounded-xl border px-4 py-3 transition-colors ${
                      isHighlighted
                        ? "border-primary bg-slate/55 text-inverse"
                        : "border-light/15 bg-transparent text-light/85"
                    }`}
                  >
                    <p className="font-semibold text-inverse">{pillar.title}</p>
                    <p className="mt-0.5 text-sm leading-relaxed text-light/85">
                      {pillar.description}
                    </p>
                  </li>
                );
              })}
            </ul>

            <div className="pt-2">
              <ButtonLink href={`/products/${product.slug}`} variant="primary" size="lg">
                {formulation.ctaLabel}
              </ButtonLink>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
