"use client";

import { ImageIcon } from "lucide-react";
import Image from "next/image";
import { useState } from "react";
import { EDITORIAL_MEDIA_SLOTS, resolveVariantEditorialImage } from "@/lib/mediaSlots";
import { ProductImage, ProductVariant } from "@/types/product";

interface ProductGalleryProps {
  productName: string;
  selectedVariant?: ProductVariant | null;
  variantImages?: ProductImage[];
  productImages?: ProductImage[];
}

export function ProductGallery({
  productName,
  selectedVariant,
  variantImages = [],
  productImages = [],
}: ProductGalleryProps) {
  const resolvedOfficial = variantImages.length > 0 ? variantImages : productImages;
  const [selectedIndex, setSelectedIndex] = useState(0);

  if (resolvedOfficial.length > 0) {
    const safeIndex =
      selectedIndex >= 0 && selectedIndex < resolvedOfficial.length ? selectedIndex : 0;
    const activeImage = resolvedOfficial[safeIndex];

    return (
      <div className="space-y-4">
        <div className="relative aspect-[4/4.2] w-full overflow-hidden rounded-xl bg-light shadow-soft">
          <Image
            src={activeImage.url}
            alt={activeImage.alt || `${productName} - ${selectedVariant?.flavour ?? "Pack"}`}
            fill
            sizes="(max-width: 1024px) 100vw, 50vw"
            className="object-contain p-6"
            priority
          />
        </div>
        {resolvedOfficial.length > 1 && (
          <div className="grid grid-cols-4 gap-3">
            {resolvedOfficial.map((img, idx) => (
              <button
                key={`${img.url}-${idx}`}
                type="button"
                onClick={() => setSelectedIndex(idx)}
                className={`relative aspect-square overflow-hidden rounded-lg border bg-surface transition-all cursor-pointer ${
                  idx === safeIndex
                    ? "border-navy ring-2 ring-primary/50"
                    : "border-border-subtle hover:border-border-strong"
                }`}
                aria-label={`View image ${idx + 1}: ${img.alt}`}
              >
                <Image
                  src={img.url}
                  alt={img.alt}
                  fill
                  sizes="120px"
                  className="object-contain p-2"
                />
              </button>
            ))}
          </div>
        )}
      </div>
    );
  }

  // Temporary editorial gallery composition when official packaging images are pending Cloudinary upload
  const flavourImage = resolveVariantEditorialImage(selectedVariant);
  const flavourName = selectedVariant?.flavour ?? "Chocolate";
  const isKesar = flavourName.toLowerCase().includes("kesar");

  const editorialSlides = [
    {
      url: flavourImage,
      label: `${flavourName} Flavour Serving`,
      caption: `Editorial ${flavourName} visual · Official packaging photography pending client delivery`,
      objectPosition: isKesar ? "object-[28%_center]" : "object-[74%_center]",
    },
    {
      url: EDITORIAL_MEDIA_SLOTS.prepStep1,
      label: "33.3 g Single Sachet",
      caption: "Editorial preparation step · Official sachet photography pending client delivery",
      objectPosition: "object-center",
    },
    {
      url: EDITORIAL_MEDIA_SLOTS.prepStep2,
      label: "Mix With Water or Milk",
      caption: "Editorial mixing visual · Replaceable with Cloudinary asset",
      objectPosition: "object-center",
    },
    {
      url: EDITORIAL_MEDIA_SLOTS.ingredientsFlatlay,
      label: "Ingredients & Nutrition",
      caption: "Editorial ingredient flat-lay · Official label photography pending client delivery",
      objectPosition: "object-[32%_center]",
    },
  ];

  const safeEditorialIndex =
    selectedIndex >= 0 && selectedIndex < editorialSlides.length ? selectedIndex : 0;
  const activeSlide = editorialSlides[safeEditorialIndex];

  return (
    <div className="space-y-4">
      <div className="relative aspect-[4/4.2] w-full overflow-hidden rounded-xl bg-light shadow-card">
        <Image
          src={activeSlide.url}
          alt={`${productName} (${flavourName}) — ${activeSlide.label}`}
          fill
          sizes="(max-width: 1024px) 100vw, 50vw"
          className={`object-cover ${activeSlide.objectPosition}`}
          priority
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-navy/75 via-transparent to-navy/20"
        />

        <div className="absolute inset-x-5 top-5 flex items-center justify-between gap-2 text-xs text-inverse">
          <span className="rounded-full bg-navy/90 px-3.5 py-1 font-semibold backdrop-blur-sm">
            {flavourName} Pack
          </span>
          <span className="rounded-full bg-slate/90 px-3 py-1 font-mono text-[11px] backdrop-blur-sm">
            300 g · 9 × 33.3 g
          </span>
        </div>

        <div className="absolute inset-x-5 bottom-5 flex items-center gap-2.5 rounded-lg bg-navy/85 px-4 py-2.5 text-xs text-inverse backdrop-blur-sm">
          <ImageIcon className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
          <span>{activeSlide.caption}</span>
        </div>
      </div>

      <div className="grid grid-cols-4 gap-3">
        {editorialSlides.map((slide, idx) => {
          const isSelected = idx === safeEditorialIndex;
          return (
            <button
              key={slide.label}
              type="button"
              onClick={() => setSelectedIndex(idx)}
              className={`group relative aspect-square overflow-hidden rounded-lg border transition-all cursor-pointer ${
                isSelected
                  ? "border-navy ring-2 ring-primary/60"
                  : "border-border-subtle hover:border-border-strong"
              }`}
              aria-label={`Select ${slide.label}`}
            >
              <Image
                src={slide.url}
                alt={slide.label}
                fill
                sizes="140px"
                className="object-cover"
              />
              <span className="absolute inset-x-0 bottom-0 bg-navy/85 px-1.5 py-1 text-[10px] font-medium text-inverse truncate">
                {slide.label}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
