import {
  AvailabilityStatus,
  Measurement,
  PackagingInfo,
  PendingOrConfirmedStatus,
  Product,
  ProductVariant,
} from "./product";

export interface CartItem {
  productId: string;
  productSlug: string;
  productName: string;
  brand: string;
  variantId: string;
  variantSlug: string;
  flavour: string;
  netWeight: Measurement;
  packaging: PackagingInfo;
  quantity: number;
  addedAt: string;
}

export type ReconciledItemIssue =
  | "none"
  | "product_unavailable"
  | "variant_removed"
  | "out_of_stock"
  | "exceeds_stock"
  | "pricing_pending";

export interface ReconciledCartItem {
  item: CartItem;
  product: Product | null;
  variant: ProductVariant | null;
  isCatalogLoaded: boolean;
  isAvailableForPurchase: boolean;
  issue: ReconciledItemIssue;
  issueMessage: string | null;
  mrp: number | null;
  currency: string;
  effectiveUnitPrice: number | null;
  lineMrpTotal: number | null;
  lineSellingTotal: number | null;
  pricingStatus: PendingOrConfirmedStatus;
  availabilityStatus: AvailabilityStatus | "unavailable";
  maxOrderQuantity: number;
  displayImageUrl: string;
  isOfficialImage: boolean;
}

export interface CartSummary {
  totalItemsCount: number;
  uniqueVariantsCount: number;
  subtotal: number | null;
  mrpTotal: number | null;
  currency: string;
  hasAllConfirmedPrices: boolean;
  hasUnavailableItems: boolean;
  hasStockIssues: boolean;
  isCatalogReady: boolean;
  canProceedToCheckout: boolean;
  checkoutBlockReason: string | null;
}

export interface AddToCartResult {
  ok: boolean;
  reason?: string;
  updatedQuantity?: number;
}
