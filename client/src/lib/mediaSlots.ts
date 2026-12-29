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
  homepageHero: "/images/editorial/homepage-hero-banner.png",
  homepageEverydayProtein: "/images/editorial/everyday-protein.jpg",
  homepageDailyRitualMain: "/images/editorial/daily-protein-lifestyle-01.jpg",
  homepageDailyRitualChocolate: "/images/editorial/daily-protein-chocolate-02.jpg",
  homepageDailyRitualKesar: "/images/editorial/daily-protein-kesar-elaichi-03.jpg",
  homepagePrepStep1: "/images/editorial/preparation-step-01.jpg",
  homepagePrepStep2: "/images/editorial/preparation-step-02.jpg",
  homepagePrepStep3: "/images/editorial/preparation-step-03.jpg",
  homepageFlavourShowcase: "/images/editorial/flavour-showcase.jpg",
  homepageNutritionOverview: "/images/editorial/ingredient-showcase.jpg",
  pdpChocolatePrimary: "/images/editorial/Product_02.jpeg.jpeg",
  pdpKesarElaichiPrimary: "/images/editorial/Product_01.jpeg.jpeg",
} as const;

export interface PdpGallerySlide {
  url: string;
  alt: string;
  label: string;
  fallbackUrl: string;
}

export function resolvePdpFallbackGallery(
  productName: string,
  selectedVariant?: ProductVariant | null,
): PdpGallerySlide[] {
  const normalized = `${selectedVariant?.slug ?? ""} ${selectedVariant?.flavour ?? ""}`.toLowerCase();
  const isKesar = normalized.includes("kesar") || normalized.includes("elaichi");

  if (isKesar) {
    return [
      {
        url: EDITORIAL_MEDIA_SLOTS.pdpKesarElaichiPrimary,
        alt: `${productName} - Kesar Elaichi 300g box, 33g sachet, and saffron cardamom shake`,
        label: "Kesar Elaichi Pack & Sachet",
        fallbackUrl: EDITORIAL_MEDIA_SLOTS.pdpKesarElaichiPrimary,
      },
      {
        url: EDITORIAL_MEDIA_SLOTS.homepageDailyRitualKesar,
        alt: "Opened AROWHEY++ Kesar Elaichi 33g sachet over milk with saffron and cardamom",
        label: "Kesar Elaichi Sachet & Saffron",
        fallbackUrl: EDITORIAL_MEDIA_SLOTS.pdpKesarElaichiPrimary,
      },
      {
        url: EDITORIAL_MEDIA_SLOTS.homepageFlavourShowcase,
        alt: "AROWHEY++ Chocolate and Kesar Elaichi 300g packs with prepared drinks",
        label: "Both Flavours Comparison",
        fallbackUrl: EDITORIAL_MEDIA_SLOTS.pdpKesarElaichiPrimary,
      },
      {
        url: EDITORIAL_MEDIA_SLOTS.homepageNutritionOverview,
        alt: "AROWHEY++ whey protein packs with featured ingredients and nutrition spheres",
        label: "Ingredient Showcase",
        fallbackUrl: EDITORIAL_MEDIA_SLOTS.pdpKesarElaichiPrimary,
      },
    ];
  }

  return [
    {
      url: EDITORIAL_MEDIA_SLOTS.pdpChocolatePrimary,
      alt: `${productName} - Chocolate 300g box, 33g sachet, and chocolate whey shake`,
      label: "Chocolate Pack & Sachet",
      fallbackUrl: EDITORIAL_MEDIA_SLOTS.pdpChocolatePrimary,
    },
    {
      url: EDITORIAL_MEDIA_SLOTS.homepageDailyRitualChocolate,
      alt: "AROWHEY++ Chocolate 33g sachet beside a glass of blended chocolate whey shake",
      label: "Chocolate Sachet & Shake",
      fallbackUrl: EDITORIAL_MEDIA_SLOTS.pdpChocolatePrimary,
    },
    {
      url: EDITORIAL_MEDIA_SLOTS.homepageFlavourShowcase,
      alt: "AROWHEY++ Chocolate and Kesar Elaichi 300g packs with prepared drinks",
      label: "Both Flavours Comparison",
      fallbackUrl: EDITORIAL_MEDIA_SLOTS.pdpChocolatePrimary,
    },
    {
      url: EDITORIAL_MEDIA_SLOTS.homepageNutritionOverview,
      alt: "AROWHEY++ whey protein packs with featured ingredients and nutrition spheres",
      label: "Ingredient Showcase",
      fallbackUrl: EDITORIAL_MEDIA_SLOTS.pdpChocolatePrimary,
    },
  ];
}

export function resolvePdpGalleryItems(params: {
  productName: string;
  selectedVariant?: ProductVariant | null;
  variantImages?: ProductImage[];
  productImages?: ProductImage[];
}): {
  slides: PdpGallerySlide[];
  source: "variant_cloudinary" | "product_cloudinary" | "local_editorial";
} {
  const { productName, selectedVariant, variantImages = [], productImages = [] } = params;
  const localSlides = resolvePdpFallbackGallery(productName, selectedVariant);
  const defaultFallbackUrl = localSlides[0]?.url ?? EDITORIAL_MEDIA_SLOTS.pdpChocolatePrimary;
  const flavourName = selectedVariant?.flavour ?? "Pack";

  if (variantImages.length > 0) {
    return {
      source: "variant_cloudinary",
      slides: variantImages.map((img, idx) => ({
        url: img.url,
        alt: img.alt || `${productName} (${flavourName}) — Image ${idx + 1}`,
        label: img.alt || `${flavourName} Image ${idx + 1}`,
        fallbackUrl: localSlides[idx]?.url ?? defaultFallbackUrl,
      })),
    };
  }

  if (productImages.length > 0) {
    return {
      source: "product_cloudinary",
      slides: productImages.map((img, idx) => ({
        url: img.url,
        alt: img.alt || `${productName} (${flavourName}) — Image ${idx + 1}`,
        label: img.alt || `${productName} Image ${idx + 1}`,
        fallbackUrl: localSlides[idx]?.url ?? defaultFallbackUrl,
      })),
    };
  }

  return {
    source: "local_editorial",
    slides: localSlides,
  };
}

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
