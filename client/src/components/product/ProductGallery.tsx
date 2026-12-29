"use client";

import { ImageIcon } from "lucide-react";
import Image from "next/image";
import { useState } from "react";
import { resolvePdpGalleryItems } from "@/lib/mediaSlots";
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
  const { slides } = resolvePdpGalleryItems({
    productName,
    selectedVariant,
    variantImages,
    productImages,
  });

  const [selectedIndex, setSelectedIndex] = useState(0);
  const [failedUrls, setFailedUrls] = useState<Record<string, boolean>>({});

  const safeIndex = selectedIndex >= 0 && selectedIndex < slides.length ? selectedIndex : 0;
  const activeSlide = slides[safeIndex];

  const resolveRenderSrc = (primaryUrl: string, fallbackUrl: string): string | null => {
    if (!failedUrls[primaryUrl]) {
      return primaryUrl;
    }
    if (fallbackUrl && fallbackUrl !== primaryUrl && !failedUrls[fallbackUrl]) {
      return fallbackUrl;
    }
    return null;
  };

  const handleImageError = (url: string) => {
    setFailedUrls((prev) => (prev[url] ? prev : { ...prev, [url]: true }));
  };

  if (!activeSlide) {
    return (
      <div className="mx-auto w-full max-w-[460px] sm:max-w-[500px] lg:max-w-none">
        <div className="flex aspect-square max-h-[340px] sm:max-h-[430px] lg:max-h-[520px] w-full flex-col items-center justify-center gap-2 rounded-xl border border-border-subtle bg-light p-6 text-ink-muted">
          <ImageIcon className="h-8 w-8" aria-hidden="true" />
          <span className="text-xs font-medium">Product image unavailable</span>
        </div>
      </div>
    );
  }

  const activeSrc = resolveRenderSrc(activeSlide.url, activeSlide.fallbackUrl);

  return (
    <div
      className="mx-auto w-full max-w-[460px] sm:max-w-[500px] lg:max-w-none space-y-3"
      data-testid="pdp-gallery"
    >
      <div className="relative aspect-square max-h-[340px] sm:max-h-[430px] lg:max-h-[520px] xl:max-h-[550px] w-full overflow-hidden rounded-xl border border-border-subtle bg-light shadow-soft">
        {activeSrc ? (
          <Image
            key={activeSrc}
            src={activeSrc}
            alt={activeSlide.alt}
            fill
            sizes="(max-width: 640px) 92vw, (max-width: 1024px) 500px, 50vw"
            className="object-contain p-2 sm:p-3"
            priority
            onError={() => handleImageError(activeSrc)}
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center gap-2 p-6 text-ink-muted">
            <ImageIcon className="h-8 w-8" aria-hidden="true" />
            <span className="text-xs font-medium">{activeSlide.label}</span>
          </div>
        )}
      </div>

      {slides.length > 1 && (
        <div
          className="grid grid-cols-4 gap-2 sm:gap-3"
          role="group"
          aria-label="Product gallery thumbnails"
          data-testid="pdp-gallery-thumbnails"
        >
          {slides.map((slide, idx) => {
            const isSelected = idx === safeIndex;
            const thumbSrc = resolveRenderSrc(slide.url, slide.fallbackUrl);

            return (
              <button
                key={`${slide.url}-${idx}`}
                type="button"
                onClick={() => setSelectedIndex(idx)}
                aria-label={`View image ${idx + 1}: ${slide.label}`}
                aria-pressed={isSelected}
                title={slide.label}
                data-testid={`pdp-thumbnail-${idx}`}
                className={`relative aspect-square overflow-hidden rounded-lg border bg-light transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy focus-visible:ring-offset-1 ${
                  isSelected
                    ? "border-navy ring-2 ring-primary"
                    : "border-border-subtle hover:border-border-strong"
                }`}
              >
                {thumbSrc ? (
                  <Image
                    src={thumbSrc}
                    alt={slide.label}
                    fill
                    sizes="(max-width: 640px) 22vw, 120px"
                    className="object-contain p-1"
                    onError={() => handleImageError(thumbSrc)}
                  />
                ) : (
                  <span className="flex h-full w-full items-center justify-center text-ink-muted">
                    <ImageIcon className="h-4 w-4" aria-hidden="true" />
                  </span>
                )}
                <span className="sr-only">{slide.label}</span>
              </button>
            );
          })}
        </div>
      )}

      <p
        className="text-center text-xs font-medium text-ink-muted sm:text-left"
        data-testid="pdp-gallery-caption"
      >
        {selectedVariant?.flavour ? `${selectedVariant.flavour} · ` : ""}
        {activeSlide.label}
      </p>
    </div>
  );
}
