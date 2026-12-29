"use client";

import Image from "next/image";
import { useState } from "react";
import { ButtonLink } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { HOMEPAGE_CONTENT } from "@/data/homepageContent";
import { EDITORIAL_MEDIA_SLOTS } from "@/lib/mediaSlots";

type NutritionCategory = "all" | "macronutrients" | "vitamins" | "minerals" | "other";

export function NutritionSpotlightSection() {
  const { nutritionOverview, nutritionTables } = HOMEPAGE_CONTENT;
  const [activeTab, setActiveTab] = useState<NutritionCategory>("all");

  const tabs: Array<{ key: NutritionCategory; label: string }> = [
    { key: "all", label: "All Nutrients" },
    { key: "macronutrients", label: "Macronutrients" },
    { key: "vitamins", label: "Vitamins" },
    { key: "minerals", label: "Essential Minerals" },
    { key: "other", label: "Other Components" },
  ];

  const showMacros = activeTab === "all" || activeTab === "macronutrients";
  const showVitamins = activeTab === "all" || activeTab === "vitamins";
  const showMinerals = activeTab === "all" || activeTab === "minerals";
  const showOther = activeTab === "all" || activeTab === "other";

  return (
    <div id="nutrition">
      {/* Section 9: Studio Flat-Lay Nutrition Overview */}
      <section className="relative overflow-hidden bg-surface">
        {/* Tablet & Mobile stacked showcase (preserves ingredient spheres & packs uncropped) */}
        <div className="relative aspect-[2130/1015] w-full bg-surface lg:hidden">
          <Image
            src={EDITORIAL_MEDIA_SLOTS.homepageNutritionOverview}
            alt="AROWHEY++ Chocolate and Kesar Elaichi 300g packs surrounded by chocolate, almonds, milk splash, saffron, green cardamom, and whey protein powder"
            fill
            sizes="100vw"
            className="object-cover object-left"
          />
        </div>

        <div className="relative lg:min-h-[580px] flex items-center">
          <Image
            src={EDITORIAL_MEDIA_SLOTS.homepageNutritionOverview}
            alt="AROWHEY++ Chocolate and Kesar Elaichi 300g packs surrounded by chocolate, almonds, milk splash, saffron, green cardamom, and whey protein powder"
            fill
            sizes="100vw"
            className="hidden lg:block object-contain object-left"
          />

          <div
            aria-hidden="true"
            className="hidden lg:block absolute inset-0 bg-gradient-to-l from-surface via-surface/92 via-[42%] to-transparent"
          />

          <Container className="relative z-10 py-10 sm:py-14 lg:py-20">
            <div className="ml-auto max-w-2xl lg:max-w-lg space-y-6 text-left lg:text-center">
              <div className="space-y-3">
                <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-ink-secondary">
                  {nutritionOverview.smallHeading}
                </p>
                <h2 className="font-display text-3xl font-semibold leading-[1.08] tracking-[-0.02em] text-ink sm:text-4xl lg:text-[2.85rem]">
                  {nutritionOverview.heading}
                </h2>
                <div className="space-y-2 text-base leading-relaxed text-ink-secondary">
                  {nutritionOverview.paragraphs.map((paragraph) => (
                    <p key={paragraph}>{paragraph}</p>
                  ))}
                </div>
              </div>

              <div className="space-y-3 pt-1">
                <h3 className="text-xs font-semibold uppercase tracking-[0.18em] text-ink-muted">
                  {nutritionOverview.statsHeading}
                </h3>
                <div className="grid grid-cols-2 gap-4 rounded-xl border border-border-subtle bg-surface/85 p-4 sm:grid-cols-4">
                  {nutritionOverview.stats.map((stat) => (
                    <div key={stat.label} className="px-2 py-1 text-center">
                      <p className="font-display text-2xl font-semibold text-ink sm:text-3xl">
                        {stat.value}
                      </p>
                      <p className="mt-1 text-xs leading-snug text-ink-secondary">
                        {stat.label}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="pt-1 flex lg:justify-center">
                <ButtonLink href="#nutrition-facts" variant="primary" size="md">
                  {nutritionOverview.ctaLabel}
                </ButtonLink>
              </div>
            </div>
          </Container>
        </div>
      </section>

      {/* Section 10: Complete Nutrition Facts Tables */}
      <section
        id="nutrition-facts"
        className="bg-light py-16 sm:py-20 border-b border-border-subtle"
      >
        <Container className="space-y-8">
          <SectionHeading
            eyebrow={nutritionTables.smallHeading}
            title={nutritionTables.heading}
            description={nutritionTables.description}
          />

          <div
            role="tablist"
            aria-label="Nutritional information categories"
            className="flex flex-wrap gap-2"
          >
            {tabs.map((tab) => {
              const isActive = activeTab === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setActiveTab(tab.key)}
                  className={`rounded-full px-4 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                    isActive
                      ? "bg-navy text-inverse"
                      : "bg-surface text-ink border border-border-subtle hover:border-navy/40"
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          <div className="grid gap-8 lg:grid-cols-2">
            {showMacros && (
              <div className="overflow-hidden border-t-2 border-navy bg-surface">
                <div className="border-b border-border-subtle bg-navy px-5 py-3.5">
                  <h3 className="font-display text-lg font-semibold text-inverse">
                    Macronutrients
                  </h3>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full border-collapse text-left text-sm">
                    <thead>
                      <tr className="border-b border-border-subtle bg-light/60 text-xs font-semibold uppercase tracking-wider text-ink">
                        <th scope="col" className="px-5 py-3">
                          Component
                        </th>
                        <th scope="col" className="px-5 py-3 text-right">
                          Per 100g
                        </th>
                        <th scope="col" className="px-5 py-3 text-right">
                          Per 33.3g
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border-subtle">
                      {nutritionTables.macronutrients.map((row) => (
                        <tr key={row.component} className="hover:bg-light/40">
                          <td className="px-5 py-3 font-medium text-ink">
                            {row.component}
                          </td>
                          <td className="px-5 py-3 text-right font-mono text-xs text-ink-secondary">
                            {row.per100g}
                          </td>
                          <td className="px-5 py-3 text-right font-mono text-xs font-semibold text-ink">
                            {row.per33g}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {showVitamins && (
              <div className="overflow-hidden border-t-2 border-navy bg-surface">
                <div className="border-b border-border-subtle bg-navy px-5 py-3.5">
                  <h3 className="font-display text-lg font-semibold text-inverse">
                    Vitamins
                  </h3>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full border-collapse text-left text-sm">
                    <thead>
                      <tr className="border-b border-border-subtle bg-light/60 text-xs font-semibold uppercase tracking-wider text-ink">
                        <th scope="col" className="px-5 py-3">
                          Vitamin
                        </th>
                        <th scope="col" className="px-5 py-3 text-right">
                          Per 33.3g Serving
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border-subtle">
                      {nutritionTables.vitamins.map((row) => (
                        <tr key={row.name} className="hover:bg-light/40">
                          <td className="px-5 py-3 font-medium text-ink">{row.name}</td>
                          <td className="px-5 py-3 text-right font-mono text-xs font-semibold text-ink">
                            {row.perServing}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {showMinerals && (
              <div className="overflow-hidden border-t-2 border-navy bg-surface">
                <div className="border-b border-border-subtle bg-navy px-5 py-3.5">
                  <h3 className="font-display text-lg font-semibold text-inverse">
                    Essential Minerals
                  </h3>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full border-collapse text-left text-sm">
                    <thead>
                      <tr className="border-b border-border-subtle bg-light/60 text-xs font-semibold uppercase tracking-wider text-ink">
                        <th scope="col" className="px-5 py-3">
                          Mineral
                        </th>
                        <th scope="col" className="px-5 py-3 text-right">
                          Per 33.3g Serving
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border-subtle">
                      {nutritionTables.minerals.map((row) => (
                        <tr key={row.name} className="hover:bg-light/40">
                          <td className="px-5 py-3 font-medium text-ink">{row.name}</td>
                          <td className="px-5 py-3 text-right font-mono text-xs font-semibold text-ink">
                            {row.perServing}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {showOther && (
              <div className="overflow-hidden border-t-2 border-navy bg-surface">
                <div className="border-b border-border-subtle bg-navy px-5 py-3.5">
                  <h3 className="font-display text-lg font-semibold text-inverse">
                    Other Components
                  </h3>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full border-collapse text-left text-sm">
                    <thead>
                      <tr className="border-b border-border-subtle bg-light/60 text-xs font-semibold uppercase tracking-wider text-ink">
                        <th scope="col" className="px-5 py-3">
                          Component
                        </th>
                        <th scope="col" className="px-5 py-3 text-right">
                          Per 33.3g Serving
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border-subtle">
                      {nutritionTables.otherComponents.map((row) => (
                        <tr key={row.name} className="hover:bg-light/40">
                          <td className="px-5 py-3 font-medium text-ink">{row.name}</td>
                          <td className="px-5 py-3 text-right font-mono text-xs font-semibold text-ink">
                            {row.perServing}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>

          <p className="border-l-2 border-primary pl-4 text-xs leading-relaxed text-ink-muted">
            <span className="font-semibold text-ink">
              {nutritionTables.noteLabel}{" "}
            </span>
            {nutritionTables.note}
          </p>
        </Container>
      </section>
    </div>
  );
}
