"use client";

import { useState } from "react";
import { NutrientEntry, NutritionalInfo } from "@/types/product";

interface NutritionTableProps {
  nutritionalInfo: NutritionalInfo;
}

type NutritionCategory = "all" | "macronutrients" | "vitamins" | "minerals" | "other";

interface NutritionGroup {
  key: Exclude<NutritionCategory, "all">;
  label: string;
  entries: NutrientEntry[];
}

export function NutritionTable({ nutritionalInfo }: NutritionTableProps) {
  const [activeTab, setActiveTab] = useState<NutritionCategory>("all");

  const groups: NutritionGroup[] = [
    {
      key: "macronutrients",
      label: "Macronutrients & Other Nutrition",
      entries: nutritionalInfo.macronutrients,
    },
    {
      key: "vitamins",
      label: "Vitamins",
      entries: nutritionalInfo.vitamins,
    },
    {
      key: "minerals",
      label: "Essential Minerals",
      entries: nutritionalInfo.essentialMinerals,
    },
    {
      key: "other",
      label: "Other Components",
      entries: nutritionalInfo.otherComponents,
    },
  ];

  const visibleGroups =
    activeTab === "all" ? groups : groups.filter((group) => group.key === activeTab);

  const tabs: Array<{ key: NutritionCategory; label: string }> = [
    { key: "all", label: "All Nutrients" },
    { key: "macronutrients", label: "Macros" },
    { key: "vitamins", label: "Vitamins" },
    { key: "minerals", label: "Minerals" },
    { key: "other", label: "Other Components" },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <p className="text-sm text-ink-secondary">
          Serving size:{" "}
          <span className="font-semibold text-ink">
            {nutritionalInfo.servingSize.value} {nutritionalInfo.servingSize.unit}
          </span>
        </p>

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
      </div>

      <div className="grid gap-8 lg:grid-cols-2">
        {visibleGroups.map((group) => (
          <div
            key={group.key}
            className="overflow-hidden border-t-2 border-navy bg-surface"
          >
            <div className="border-b border-border-subtle bg-navy px-5 py-3.5">
              <h3 className="font-display text-lg font-semibold text-inverse">
                {group.label}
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
                      Per 100 g
                    </th>
                    <th scope="col" className="px-5 py-3 text-right">
                      Per {nutritionalInfo.servingSize.value}{" "}
                      {nutritionalInfo.servingSize.unit}
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border-subtle">
                  {group.entries.map((entry) => (
                    <tr key={entry.name} className="hover:bg-light/40">
                      <td className="px-5 py-3 font-medium text-ink">{entry.name}</td>
                      <td className="px-5 py-3 text-right font-mono text-xs text-ink-secondary">
                        {entry.per100g.value} {entry.per100g.unit}
                      </td>
                      <td className="px-5 py-3 text-right font-mono text-xs font-semibold text-ink">
                        {entry.perServing.value} {entry.perServing.unit}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ))}
      </div>

      <p className="border-l-2 border-primary pl-4 text-xs leading-relaxed text-ink-muted">
        {nutritionalInfo.rdaNote}
      </p>
    </div>
  );
}
