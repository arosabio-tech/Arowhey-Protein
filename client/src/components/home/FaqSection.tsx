"use client";

import { ChevronDown } from "lucide-react";
import { useState } from "react";
import { Container } from "@/components/ui/Container";
import { HOMEPAGE_CONTENT } from "@/data/homepageContent";

export function FaqSection() {
  const { faqs } = HOMEPAGE_CONTENT;
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section id="faq" className="bg-slate py-16 sm:py-24 text-inverse">
      <Container>
        <div className="grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <div className="lg:sticky lg:top-28 space-y-3">
              <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-primary">
                {faqs.smallHeading}
              </p>
              <h2 className="font-display text-3xl font-semibold leading-[1.08] tracking-[-0.02em] text-inverse sm:text-4xl lg:text-[2.85rem]">
                {faqs.heading}
              </h2>
              <p className="text-sm leading-relaxed text-light/85">
                {faqs.description}
              </p>
            </div>
          </div>

          <div className="lg:col-span-8">
            <div className="border-t border-light/30">
              {faqs.items.map((item, idx) => {
                const isOpen = openIndex === idx;
                return (
                  <div key={item.number} className="border-b border-light/30">
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      onClick={() => setOpenIndex(isOpen ? null : idx)}
                      className="flex w-full items-center justify-between gap-4 py-5 text-left text-base font-medium text-inverse transition-opacity hover:opacity-85 cursor-pointer sm:text-[17px]"
                    >
                      <span>
                        {item.number}. {item.question}
                      </span>
                      <ChevronDown
                        className={`h-4 w-4 shrink-0 text-primary transition-transform duration-200 ${
                          isOpen ? "rotate-180" : ""
                        }`}
                        aria-hidden="true"
                      />
                    </button>
                    {isOpen && (
                      <div className="pb-5 pr-8 text-sm leading-relaxed text-light/90">
                        {item.answer}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
