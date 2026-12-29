import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { resolvePdpGalleryItems } from "../src/lib/mediaSlots";
import { ProductImage, ProductVariant } from "../src/types/product";

function makeVariant(overrides: Partial<ProductVariant>): ProductVariant {
  return {
    _id: "var-1",
    productId: "prod-1",
    flavour: "Chocolate",
    slug: "chocolate",
    sku: null,
    skuStatus: "pending_confirmation",
    netWeight: { value: 300, unit: "g" },
    packaging: { sachetCount: 9, sachetWeightGrams: 33.3, description: "9 individual sachets" },
    mrp: 1312.5,
    sellingPrice: null,
    discountedPrice: null,
    pricingStatus: "pending_confirmation",
    currency: "INR",
    stockQuantity: null,
    availabilityStatus: "pending_confirmation",
    images: [],
    isActive: true,
    sortOrder: 1,
    createdAt: "2026-01-01T00:00:00.000Z",
    updatedAt: "2026-01-01T00:00:00.000Z",
    ...overrides,
  };
}

describe("PDP Gallery Flavour & Cloudinary Precedence Resolution", () => {
  const productName = "AROWHEY++ Sugar-Free Whey Protein Powder";
  const chocolateVariant = makeVariant({
    _id: "var-choc",
    flavour: "Chocolate",
    slug: "chocolate",
  });
  const kesarVariant = makeVariant({
    _id: "var-kesar",
    flavour: "Kesar Elaichi",
    slug: "kesar-elaichi",
  });

  it("resolves the 4 approved Chocolate fallback images in order", () => {
    const result = resolvePdpGalleryItems({
      productName,
      selectedVariant: chocolateVariant,
      variantImages: [],
      productImages: [],
    });

    assert.equal(result.source, "local_editorial");
    assert.deepEqual(
      result.slides.map((s) => s.url),
      [
        "/images/editorial/Product_02.jpeg.jpeg",
        "/images/editorial/daily-protein-chocolate-02.jpg",
        "/images/editorial/flavour-showcase.jpg",
        "/images/editorial/ingredient-showcase.jpg",
      ],
    );
  });

  it("resolves the 4 approved Kesar Elaichi fallback images without Chocolate-specific prep images", () => {
    const result = resolvePdpGalleryItems({
      productName,
      selectedVariant: kesarVariant,
      variantImages: [],
      productImages: [],
    });

    assert.equal(result.source, "local_editorial");
    assert.deepEqual(
      result.slides.map((s) => s.url),
      [
        "/images/editorial/Product_01.jpeg.jpeg",
        "/images/editorial/daily-protein-kesar-elaichi-03.jpg",
        "/images/editorial/flavour-showcase.jpg",
        "/images/editorial/ingredient-showcase.jpg",
      ],
    );
  });

  it("prioritizes variant Cloudinary images over product Cloudinary and local fallbacks", () => {
    const variantCloudinary: ProductImage[] = [
      { url: "https://res.cloudinary.com/demo/image/upload/v1/kesar-main.webp", alt: "Kesar Official" },
      { url: "https://res.cloudinary.com/demo/image/upload/v1/kesar-back.webp", alt: "Kesar Nutrition" },
    ];
    const productCloudinary: ProductImage[] = [
      { url: "https://res.cloudinary.com/demo/image/upload/v1/product-shared.webp", alt: "Shared Pack" },
    ];

    const result = resolvePdpGalleryItems({
      productName,
      selectedVariant: kesarVariant,
      variantImages: variantCloudinary,
      productImages: productCloudinary,
    });

    assert.equal(result.source, "variant_cloudinary");
    assert.deepEqual(
      result.slides.map((s) => s.url),
      variantCloudinary.map((i) => i.url),
    );
    assert.equal(result.slides[0]?.fallbackUrl, "/images/editorial/Product_01.jpeg.jpeg");
  });

  it("falls back to product Cloudinary images when variant Cloudinary images are empty", () => {
    const productCloudinary: ProductImage[] = [
      { url: "https://res.cloudinary.com/demo/image/upload/v1/product-shared.webp", alt: "Shared Pack" },
    ];

    const result = resolvePdpGalleryItems({
      productName,
      selectedVariant: chocolateVariant,
      variantImages: [],
      productImages: productCloudinary,
    });

    assert.equal(result.source, "product_cloudinary");
    assert.equal(result.slides[0]?.url, productCloudinary[0]?.url);
    assert.equal(result.slides[0]?.fallbackUrl, "/images/editorial/Product_02.jpeg.jpeg");
  });
});
