import { ShieldAlert } from "lucide-react";
import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { HOMEPAGE_CONTENT } from "@/data/homepageContent";

export function IngredientsQualitySection() {
  const { ingredientsAndRegulatory } = HOMEPAGE_CONTENT;

  return (
    <div id="quality">
      {/* Slate Blue Free-From / Quality Marquee Strip */}
      <section className="overflow-hidden border-b border-border-subtle bg-slate py-5 text-inverse">
        <div className="animate-marquee items-center gap-8 px-4">
          {[
            ...ingredientsAndRegulatory.marqueePillars,
            ...ingredientsAndRegulatory.marqueePillars,
          ].map((item, idx) => (
            <span
              key={`${item}-${idx}`}
              className="flex shrink-0 items-center gap-6 text-sm font-medium tracking-wide"
            >
              <span>{item}</span>
              <span aria-hidden="true" className="text-primary">
                ·
              </span>
            </span>
          ))}
        </div>
      </section>

      {/* Section 11: Full Ingredient Disclosure and Regulatory Details */}
      <section className="bg-surface py-16 sm:py-20">
        <Container className="space-y-12">
          <SectionHeading
            eyebrow={ingredientsAndRegulatory.smallHeading}
            title={ingredientsAndRegulatory.heading}
            description={ingredientsAndRegulatory.paragraphs.join(" ")}
          />

          <div className="border-t-2 border-navy bg-surface p-6 sm:p-8 space-y-6">
            <div className="space-y-4">
              <div className="flex flex-wrap items-baseline justify-between gap-3 border-b border-border-subtle pb-4">
                <h3 className="font-display text-2xl font-semibold text-ink">
                  {ingredientsAndRegulatory.ingredientsTitle}
                </h3>
                <span className="font-mono text-xs font-medium text-ink-secondary">
                  {ingredientsAndRegulatory.ingredients.length} listed components
                </span>
              </div>

              <ul className="flex flex-wrap gap-2">
                {ingredientsAndRegulatory.ingredients.map((item) => (
                  <li
                    key={item}
                    className="rounded-full bg-light border border-border-subtle px-3.5 py-1.5 text-xs font-medium text-ink"
                  >
                    {item}
                  </li>
                ))}
              </ul>
            </div>

            <div className="border-t border-border-subtle pt-4 space-y-2.5">
              <h4 className="text-xs font-semibold uppercase tracking-[0.14em] text-ink-secondary">
                {ingredientsAndRegulatory.additionalComponentsTitle}
              </h4>
              <ul className="flex flex-wrap gap-2">
                {ingredientsAndRegulatory.additionalComponents.map((component) => (
                  <li
                    key={component}
                    className="rounded-full bg-light border border-border-subtle px-3.5 py-1.5 text-xs font-medium text-ink"
                  >
                    {component}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="grid gap-8 lg:grid-cols-2">
            <div className="border-t-2 border-navy bg-surface p-6 sm:p-8 space-y-6">
              <div>
                <div className="flex items-center gap-2.5">
                  <ShieldAlert className="h-5 w-5 text-navy" aria-hidden="true" />
                  <h3 className="font-display text-2xl font-semibold text-ink">
                    {ingredientsAndRegulatory.usageTitle}
                  </h3>
                </div>
                <ul className="mt-3 space-y-2.5 text-sm leading-relaxed text-ink-secondary">
                  {ingredientsAndRegulatory.usageItems.map((item) => (
                    <li key={item} className="flex items-start gap-2.5">
                      <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-navy" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="border-t border-border-subtle pt-5">
                <h3 className="font-display text-2xl font-semibold text-ink">
                  {ingredientsAndRegulatory.storageTitle}
                </h3>
                <ul className="mt-3 space-y-2.5 text-sm leading-relaxed text-ink-secondary">
                  {ingredientsAndRegulatory.storageItems.map((item) => (
                    <li key={item} className="flex items-start gap-2.5">
                      <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="border-t-2 border-navy bg-surface p-6 sm:p-8 space-y-5">
              <h3 className="font-display text-2xl font-semibold text-ink">
                {ingredientsAndRegulatory.regulatoryTitle}
              </h3>

              <dl className="grid gap-3 text-sm sm:grid-cols-2">
                {ingredientsAndRegulatory.regulatoryDetails.map((detail) => (
                  <div
                    key={detail.label}
                    className={`bg-light p-3.5 ${
                      detail.value.includes("\n") ? "sm:col-span-2" : ""
                    }`}
                  >
                    <dt className="text-xs text-ink-muted">{detail.label}</dt>
                    <dd
                      className={`mt-0.5 whitespace-pre-line text-ink ${
                        "mono" in detail && detail.mono
                          ? "font-mono text-sm font-semibold"
                          : "font-medium"
                      }`}
                    >
                      {detail.value}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </Container>
      </section>
    </div>
  );
}
