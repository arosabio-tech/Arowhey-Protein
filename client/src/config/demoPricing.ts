import { ReconciledCartItem } from "@/types/cart";

export const DEMO_PRICING_CONFIG = {
  enabled: true,
  currency: "INR" as const,
  unitPrice: 3500,
  flavourSlugs: ["chocolate", "kesar-elaichi"] as const,
  badgeLabel: "Demo display price · Final billing pending",
} as const;

const DEMO_FLAVOUR_SLUG_SET = new Set<string>(DEMO_PRICING_CONFIG.flavourSlugs);

function normalizeFlavourIdentifier(value?: string | null): string {
  return (value ?? "").trim().toLowerCase().replace(/\s+/g, "-");
}

/**
 * Checks whether a variant slug or flavour name matches the confirmed
 * AROWHEY++ demo-priced flavours (Chocolate / Kesar Elaichi).
 */
export function isDemoPricedFlavour(slugOrFlavour?: string | null): boolean {
  if (!DEMO_PRICING_CONFIG.enabled) {
    return false;
  }

  const normalized = normalizeFlavourIdentifier(slugOrFlavour);
  return normalized.length > 0 && DEMO_FLAVOUR_SLUG_SET.has(normalized);
}

/**
 * Returns the temporary frontend display price (INR 3500) only when enabled
 * and no authoritative backend selling price is confirmed. Never used for
 * server validation, order creation, or payment processing.
 */
export function getDemoDisplayUnitPrice(
  slugOrFlavour?: string | null,
  confirmedSellingPrice?: number | null,
): number | null {
  if (
    !DEMO_PRICING_CONFIG.enabled ||
    (typeof confirmedSellingPrice === "number" && confirmedSellingPrice > 0)
  ) {
    return null;
  }

  return isDemoPricedFlavour(slugOrFlavour)
    ? DEMO_PRICING_CONFIG.unitPrice
    : null;
}

/**
 * Computes an aggregate temporary display total for reconciled cart items when
 * backend selling prices are pending confirmation. Does not alter checkout
 * eligibility or server validation state.
 */
export function calculateDemoCartDisplaySummary(
  reconciledItems: ReconciledCartItem[],
): {
  isDemoActive: boolean;
  demoSubtotal: number | null;
} {
  if (!DEMO_PRICING_CONFIG.enabled || reconciledItems.length === 0) {
    return { isDemoActive: false, demoSubtotal: null };
  }

  let hasAnyDemoItem = false;
  let total = 0;

  for (const entry of reconciledItems) {
    const unitPrice =
      entry.effectiveUnitPrice ??
      getDemoDisplayUnitPrice(entry.item.variantSlug || entry.item.flavour);

    if (unitPrice === null) {
      return { isDemoActive: false, demoSubtotal: null };
    }

    if (entry.effectiveUnitPrice === null) {
      hasAnyDemoItem = true;
    }

    total += unitPrice * entry.item.quantity;
  }

  return {
    isDemoActive: hasAnyDemoItem,
    demoSubtotal: Number(total.toFixed(2)),
  };
}
