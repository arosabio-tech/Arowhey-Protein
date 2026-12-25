import { resolveVariantEditorialImage } from "@/lib/mediaSlots";
import {
  CartItem,
  CartSummary,
  ReconciledCartItem,
  ReconciledItemIssue,
} from "@/types/cart";
import { Product, ProductVariant } from "@/types/product";

export const MAX_CART_ITEM_QUANTITY = 20;

export function isValidQuantity(quantity: number): boolean {
  return Number.isInteger(quantity) && quantity >= 1 && quantity <= MAX_CART_ITEM_QUANTITY;
}

export function isVariantAddable(
  product: Pick<Product, "isPublished" | "isActive">,
  variant: Pick<ProductVariant, "isActive" | "availabilityStatus" | "stockQuantity">,
): { allowed: boolean; reason?: string } {
  if (!product.isPublished || !product.isActive) {
    return { allowed: false, reason: "This product is currently unavailable." };
  }

  if (!variant.isActive) {
    return { allowed: false, reason: "This flavour variant is currently inactive." };
  }

  if (variant.availabilityStatus === "out_of_stock") {
    return { allowed: false, reason: "This flavour variant is currently out of stock." };
  }

  if (variant.stockQuantity !== null && variant.stockQuantity <= 0) {
    return { allowed: false, reason: "This flavour variant is currently out of stock." };
  }

  return { allowed: true };
}

export function getMaxQuantityForVariant(
  variant: Pick<ProductVariant, "stockQuantity"> | null,
): number {
  if (variant && typeof variant.stockQuantity === "number" && variant.stockQuantity >= 0) {
    return Math.min(MAX_CART_ITEM_QUANTITY, variant.stockQuantity);
  }
  return MAX_CART_ITEM_QUANTITY;
}

export function getEffectiveUnitPrice(
  variant: Pick<
    ProductVariant,
    "pricingStatus" | "sellingPrice" | "discountedPrice" | "mrp"
  >,
): number | null {
  if (
    variant.pricingStatus !== "confirmed" ||
    typeof variant.sellingPrice !== "number" ||
    variant.sellingPrice <= 0
  ) {
    return null;
  }

  if (
    typeof variant.discountedPrice === "number" &&
    variant.discountedPrice > 0 &&
    variant.discountedPrice < variant.sellingPrice
  ) {
    return variant.discountedPrice;
  }

  return variant.sellingPrice;
}

export function sanitizePersistedCartItems(raw: unknown): CartItem[] {
  if (!Array.isArray(raw)) {
    return [];
  }

  const deduped = new Map<string, CartItem>();

  for (const entry of raw) {
    if (typeof entry !== "object" || entry === null) {
      continue;
    }

    const record = entry as Record<string, unknown>;
    const productId = typeof record.productId === "string" ? record.productId.trim() : "";
    const productSlug =
      typeof record.productSlug === "string" ? record.productSlug.trim() : "";
    const productName =
      typeof record.productName === "string" ? record.productName.trim() : "";
    const brand = typeof record.brand === "string" ? record.brand.trim() : "";
    const variantId = typeof record.variantId === "string" ? record.variantId.trim() : "";
    const variantSlug =
      typeof record.variantSlug === "string" ? record.variantSlug.trim() : "";
    const flavour = typeof record.flavour === "string" ? record.flavour.trim() : "";
    const quantity = typeof record.quantity === "number" ? record.quantity : NaN;

    if (
      !productId ||
      !productSlug ||
      !productName ||
      !variantId ||
      !variantSlug ||
      !flavour ||
      !Number.isInteger(quantity) ||
      quantity < 1
    ) {
      continue;
    }

    const netWeightRaw = record.netWeight as Record<string, unknown> | undefined;
    const packagingRaw = record.packaging as Record<string, unknown> | undefined;

    const netWeight =
      netWeightRaw &&
      typeof netWeightRaw.value === "number" &&
      typeof netWeightRaw.unit === "string"
        ? { value: netWeightRaw.value, unit: netWeightRaw.unit }
        : { value: 300, unit: "g" };

    const packaging =
      packagingRaw &&
      typeof packagingRaw.sachetCount === "number" &&
      typeof packagingRaw.sachetWeightGrams === "number" &&
      typeof packagingRaw.description === "string"
        ? {
            sachetCount: packagingRaw.sachetCount,
            sachetWeightGrams: packagingRaw.sachetWeightGrams,
            description: packagingRaw.description,
          }
        : {
            sachetCount: 9,
            sachetWeightGrams: 33.3,
            description: "9 individual sachets",
          };

    const existing = deduped.get(variantId);
    const mergedQuantity = Math.min(
      MAX_CART_ITEM_QUANTITY,
      (existing?.quantity ?? 0) + quantity,
    );

    deduped.set(variantId, {
      productId,
      productSlug,
      productName,
      brand: brand || "AROWHEY++",
      variantId,
      variantSlug,
      flavour,
      netWeight,
      packaging,
      quantity: mergedQuantity,
      addedAt:
        typeof record.addedAt === "string"
          ? record.addedAt
          : new Date().toISOString(),
    });
  }

  return Array.from(deduped.values());
}

export function reconcileCartItem(
  item: CartItem,
  product: Product | null,
  isCatalogError = false,
): ReconciledCartItem {
  if (!product) {
    return {
      item,
      product: null,
      variant: null,
      isCatalogLoaded: isCatalogError,
      isAvailableForPurchase: false,
      issue: isCatalogError ? "product_unavailable" : "none",
      issueMessage: isCatalogError
        ? "This product is no longer available in the catalog. Remove it to continue."
        : null,
      mrp: null,
      currency: "INR",
      effectiveUnitPrice: null,
      lineMrpTotal: null,
      lineSellingTotal: null,
      pricingStatus: "pending_confirmation",
      availabilityStatus: "unavailable",
      maxOrderQuantity: MAX_CART_ITEM_QUANTITY,
      displayImageUrl: resolveVariantEditorialImage({
        slug: item.variantSlug,
        flavour: item.flavour,
        images: [],
      } as unknown as ProductVariant),
      isOfficialImage: false,
    };
  }

  const variant =
    product.variants.find(
      (v) => v._id === item.variantId || v.slug === item.variantSlug,
    ) ?? null;

  if (!variant || !variant.isActive || !product.isPublished || !product.isActive) {
    return {
      item,
      product,
      variant,
      isCatalogLoaded: true,
      isAvailableForPurchase: false,
      issue: "variant_removed",
      issueMessage:
        "This flavour variant is currently unavailable or removed from the catalog. Please remove it from your cart.",
      mrp: variant?.mrp ?? null,
      currency: variant?.currency ?? "INR",
      effectiveUnitPrice: null,
      lineMrpTotal: null,
      lineSellingTotal: null,
      pricingStatus: "pending_confirmation",
      availabilityStatus: "unavailable",
      maxOrderQuantity: 0,
      displayImageUrl: resolveVariantEditorialImage({
        slug: item.variantSlug,
        flavour: item.flavour,
        images: product.images,
      } as unknown as ProductVariant),
      isOfficialImage: product.images.length > 0,
    };
  }

  const effectiveUnitPrice = getEffectiveUnitPrice(variant);
  const maxOrderQuantity = getMaxQuantityForVariant(variant);
  const officialUrl = variant.images[0]?.url ?? product.images[0]?.url ?? null;

  let issue: ReconciledItemIssue = "none";
  let issueMessage: string | null = null;
  let isAvailableForPurchase = true;

  if (
    variant.availabilityStatus === "out_of_stock" ||
    (variant.stockQuantity !== null && variant.stockQuantity <= 0)
  ) {
    issue = "out_of_stock";
    issueMessage = "Currently out of stock. Remove this item before checkout.";
    isAvailableForPurchase = false;
  } else if (
    variant.stockQuantity !== null &&
    item.quantity > variant.stockQuantity
  ) {
    issue = "exceeds_stock";
    issueMessage = `Only ${variant.stockQuantity} pack(s) available in stock.`;
  } else if (effectiveUnitPrice === null) {
    issue = "pricing_pending";
    issueMessage = "Selling price pending confirmation.";
  }

  return {
    item,
    product,
    variant,
    isCatalogLoaded: true,
    isAvailableForPurchase,
    issue,
    issueMessage,
    mrp: variant.mrp,
    currency: variant.currency,
    effectiveUnitPrice,
    lineMrpTotal: Number((variant.mrp * item.quantity).toFixed(2)),
    lineSellingTotal:
      effectiveUnitPrice !== null
        ? Number((effectiveUnitPrice * item.quantity).toFixed(2))
        : null,
    pricingStatus: variant.pricingStatus,
    availabilityStatus: variant.availabilityStatus,
    maxOrderQuantity,
    displayImageUrl: officialUrl ?? resolveVariantEditorialImage(variant),
    isOfficialImage: Boolean(officialUrl),
  };
}

export function calculateCartSummary(
  reconciledItems: ReconciledCartItem[],
): CartSummary {
  const totalItemsCount = reconciledItems.reduce(
    (sum, entry) => sum + entry.item.quantity,
    0,
  );
  const uniqueVariantsCount = reconciledItems.length;

  if (reconciledItems.length === 0) {
    return {
      totalItemsCount: 0,
      uniqueVariantsCount: 0,
      subtotal: null,
      mrpTotal: null,
      currency: "INR",
      hasAllConfirmedPrices: false,
      hasUnavailableItems: false,
      hasStockIssues: false,
      isCatalogReady: true,
      canProceedToCheckout: false,
      checkoutBlockReason: "Your cart is empty.",
    };
  }

  const isCatalogReady = reconciledItems.every((entry) => entry.isCatalogLoaded);
  const hasUnavailableItems = reconciledItems.some(
    (entry) =>
      entry.issue === "product_unavailable" ||
      entry.issue === "variant_removed" ||
      entry.issue === "out_of_stock",
  );
  const hasStockIssues = reconciledItems.some(
    (entry) => entry.issue === "exceeds_stock",
  );
  const hasAllConfirmedPrices = reconciledItems.every(
    (entry) => entry.effectiveUnitPrice !== null && entry.lineSellingTotal !== null,
  );

  const mrpTotal = reconciledItems.every((entry) => entry.lineMrpTotal !== null)
    ? Number(
        reconciledItems
          .reduce((sum, entry) => sum + (entry.lineMrpTotal ?? 0), 0)
          .toFixed(2),
      )
    : null;

  const subtotal = hasAllConfirmedPrices
    ? Number(
        reconciledItems
          .reduce((sum, entry) => sum + (entry.lineSellingTotal ?? 0), 0)
          .toFixed(2),
      )
    : null;

  const currency = reconciledItems[0]?.currency ?? "INR";

  let checkoutBlockReason: string | null = null;
  if (!isCatalogReady) {
    checkoutBlockReason = "Verifying authoritative catalog prices and availability.";
  } else if (hasUnavailableItems) {
    checkoutBlockReason =
      "Please remove unavailable or out-of-stock items before proceeding to checkout.";
  } else if (hasStockIssues) {
    checkoutBlockReason =
      "Please adjust item quantities to match available stock before proceeding.";
  } else if (!hasAllConfirmedPrices) {
    checkoutBlockReason =
      "Checkout is unavailable until selling prices are confirmed by the store.";
  }

  return {
    totalItemsCount,
    uniqueVariantsCount,
    subtotal,
    mrpTotal,
    currency,
    hasAllConfirmedPrices,
    hasUnavailableItems,
    hasStockIssues,
    isCatalogReady,
    canProceedToCheckout: checkoutBlockReason === null,
    checkoutBlockReason,
  };
}
