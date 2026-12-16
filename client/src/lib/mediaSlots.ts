import { Product, ProductImage, ProductVariant } from "@/types/product";

/**
 * Replaceable editorial media slot mapping.
 *
 * Official product packaging images from Cloudinary (stored on `product.images`
 * and `variant.images`) always take precedence when populated. Until official
 * packaging assets are delivered, these unbranded editorial compositions provide
 * photography-led visual framing without inventing product labels or logos.
 */
export const EDITORIAL_MEDIA_SLOTS = {
  heroChocolate: "/images/editorial/hero-chocolate.jpg",
  flavourChocolate: "/images/editorial/hero-chocolate.jpg",
  flavourKesarElaichi: "/images/editorial/flavour-kesar-elaichi.jpg",
  ingredientsFlatlay: "/images/editorial/ingredients-flatlay.jpg",
  benefitsRitual: "/images/editorial/benefits-ritual.jpg",
  prepStep1: "/images/editorial/prep-step-1.jpg",
  prepStep2: "/images/editorial/prep-step-2.jpg",
  prepStep3: "/images/editorial/prep-step-3.jpg",
} as const;

export function resolveVariantEditorialImage(variant?: ProductVariant | null): string {
  if (!variant) {
    return EDITORIAL_MEDIA_SLOTS.flavourChocolate;
  }

  if (variant.images.length > 0 && variant.images[0]?.url) {
    return variant.images[0].url;
  }

  const normalized = `${variant.slug} ${variant.flavour}`.toLowerCase();
  if (normalized.includes("kesar") || normalized.includes("elaichi")) {
    return EDITORIAL_MEDIA_SLOTS.flavourKesarElaichi;
  }

  return EDITORIAL_MEDIA_SLOTS.flavourChocolate;
}

export function resolveGalleryAssets(
  product: Product,
  selectedVariant?: ProductVariant | null,
): {
  officialImages: ProductImage[];
  editorialFallbackUrl: string;
  isOfficialPackaging: boolean;
} {
  const variantOfficial = selectedVariant?.images ?? [];
  const productOfficial = product.images ?? [];
  const officialImages = variantOfficial.length > 0 ? variantOfficial : productOfficial;

  return {
    officialImages,
    editorialFallbackUrl: resolveVariantEditorialImage(selectedVariant),
    isOfficialPackaging: officialImages.length > 0,
  };
}
