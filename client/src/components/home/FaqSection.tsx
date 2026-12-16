"use client";

import { ChevronDown } from "lucide-react";
import { useState } from "react";
import { Container } from "@/components/ui/Container";
import { formatCurrency } from "@/lib/formatters";
import { Product } from "@/types/product";

interface FaqSectionProps {
  product: Product;
}

interface FaqItem {
  question: string;
  answer: string;
}

export function FaqSection({ product }: FaqSectionProps) {
  const firstVariant = product.variants[0];
  const mrpFormatted = firstVariant
    ? formatCurrency(firstVariant.mrp, firstVariant.currency)
    : "₹1,312.50";

  const faqs: FaqItem[] = [
    {
      question: `What is ${product.name}?`,
      answer: `${product.description.split("\n\n")[0]} ${product.description.split("\n\n")[1] ?? ""}`.trim(),
    },
    {
      question: "What flavours and pack format are available?",
      answer: `There is one main AROWHEY++ product available in ${product.variants
        .map((v) => v.flavour)
        .join(" and ")} flavours. Each pack has a net weight of ${
        firstVariant ? `${firstVariant.netWeight.value} ${firstVariant.netWeight.unit}` : "300 g"
      } containing ${
        firstVariant
          ? `${firstVariant.packaging.description} (approximately ${firstVariant.packaging.sachetWeightGrams} g each)`
          : "9 individual sachets (approximately 33.3 g each)"
      }.`,
    },
    {
      question: "How do I prepare one serving of AROWHEY++?",
      answer: product.preparationInstructions.join(" "),
    },
    {
      question: "Is AROWHEY++ sugar-free and sweetener-free?",
      answer:
        "Yes. According to the supplied product label, AROWHEY++ contains 0 g sugar per 100 g and 0 g sugar per 33.3 g serving, and uses a sugar-free and sweetener-free formulation.",
    },
    {
      question: "Who is AROWHEY++ suitable for?",
      answer: `${product.ageSuitability.adultsGuidance} ${product.ageSuitability.childrenGuidance} ${product.ageSuitability.recoveryGuidance}`,
    },
    {
      question: "Who markets and manufactures AROWHEY++?",
      answer: `AROWHEY++ is marketed by ${product.certificationsAndManufacturer.marketedBy} and manufactured by ${product.certificationsAndManufacturer.manufacturedBy}. FSSAI Licence Number: ${product.certificationsAndManufacturer.fssaiLicenseNumber}. Classification: ${product.certificationsAndManufacturer.productType}.`,
    },
    {
      question: "What is the price of AROWHEY++?",
      answer: `The printed MRP is ${mrpFormatted} per 300 g pack (9 sachets). The confirmed selling price, SKUs, and opening inventory are pending client confirmation.`,
    },
  ];

  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section id="faq" className="bg-slate py-16 sm:py-24 text-inverse">
      <Container>
        <div className="grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <div className="lg:sticky lg:top-28 space-y-3">
              <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-primary">
                Frequently Asked Questions
              </p>
              <h2 className="font-display text-3xl font-semibold leading-[1.08] tracking-[-0.02em] text-inverse sm:text-4xl lg:text-[2.85rem]">
                Got Questions?
              </h2>
              <p className="text-sm leading-relaxed text-light/85">
                Answers verified strictly against supplied product documentation and label specifications.
              </p>
            </div>
          </div>

          <div className="lg:col-span-8">
            <div className="border-t border-light/30">
              {faqs.map((item, idx) => {
                const isOpen = openIndex === idx;
                return (
                  <div key={item.question} className="border-b border-light/30">
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      onClick={() => setOpenIndex(isOpen ? null : idx)}
                      className="flex w-full items-center justify-between gap-4 py-5 text-left text-base font-medium text-inverse transition-opacity hover:opacity-85 cursor-pointer sm:text-[17px]"
                    >
                      <span>{item.question}</span>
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
