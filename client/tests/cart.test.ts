import assert from "node:assert/strict";
import { before, beforeEach, describe, it } from "node:test";
import {
  calculateCartSummary,
  getEffectiveUnitPrice,
  isValidQuantity,
  isVariantAddable,
  MAX_CART_ITEM_QUANTITY,
  reconcileCartItem,
  sanitizePersistedCartItems,
} from "../src/lib/cartUtils";
import { Product, ProductVariant } from "../src/types/product";

// Set up localStorage shim before importing cartStore so zustand persist uses it
const memoryStorage = new Map<string, string>();
Object.defineProperty(globalThis, "localStorage", {
  value: {
    getItem: (key: string) => memoryStorage.get(key) ?? null,
    setItem: (key: string, value: string) => {
      memoryStorage.set(key, value);
    },
    removeItem: (key: string) => {
      memoryStorage.delete(key);
    },
    clear: () => {
      memoryStorage.clear();
    },
  },
  configurable: true,
});

function makeProduct(overrides: Partial<Product> = {}): Product {
  return {
    _id: "prod-arowhey",
    name: "AROWHEY++ Sugar-Free Whey Protein Powder",
    slug: "arowhey-sugar-free-whey-protein-powder",
    brand: "AROWHEY++",
    category: "Health & Nutrition – Protein Supplement",
    description: "Pre-digested whey protein supplement.",
    productTypes: ["80% Concentrated Whey Protein"],
    features: ["Sugar-Free"],
    benefits: [{ title: "Supports Muscle Recovery", description: "13.33 g protein" }],
    nutritionalInfo: {
      servingSize: { value: 33.3, unit: "g" },
      rdaNote: "ICMR",
      macronutrients: [],
      vitamins: [],
      essentialMinerals: [],
      otherComponents: [],
    },
    ingredients: { items: ["Whey Protein (80%)"] },
    servingRecommendations: {
      recommendedUsage: "1-2 servings daily",
      servingSizeNote: "1 sachet",
    },
    ageSuitability: {
      suggestedWebsiteCategory: "Adults (18+)",
      adultsGuidance: "Adults",
      childrenGuidance: "Consult doctor",
      recoveryGuidance: "Consult doctor",
    },
    certificationsAndManufacturer: {
      fssaiLicenseNumber: "10821999000478",
      marketedBy: "Arosa Biotech Private Limited",
      manufacturedBy: "Srijan Lifesciences Pvt. Ltd.",
      productType: "Dietary Health Supplement",
    },
    preparationInstructions: ["Step 1"],
    storageInstructions: ["Cool & dry"],
    safetyInformation: ["Not for medicinal use"],
    images: [],
    seo: { keywords: [] },
    isPublished: true,
    isActive: true,
    createdAt: "2026-12-15T00:00:00.000Z",
    updatedAt: "2026-12-15T00:00:00.000Z",
    variants: [],
    ...overrides,
  };
}

function makeVariant(overrides: Partial<ProductVariant> = {}): ProductVariant {
  return {
    _id: "var-choc",
    productId: "prod-arowhey",
    flavour: "Chocolate",
    slug: "chocolate",
    sku: null,
    skuStatus: "pending_confirmation",
    netWeight: { value: 300, unit: "g" },
    packaging: {
      sachetCount: 9,
      sachetWeightGrams: 33.3,
      description: "9 individual sachets",
    },
    mrp: 1312.5,
    currency: "INR",
    sellingPrice: null,
    discountedPrice: null,
    pricingStatus: "pending_confirmation",
    stockQuantity: null,
    availabilityStatus: "pending_confirmation",
    images: [],
    isActive: true,
    sortOrder: 1,
    createdAt: "2026-12-15T00:00:00.000Z",
    updatedAt: "2026-12-15T00:00:00.000Z",
    ...overrides,
  };
}

describe("Cart utilities & validation", () => {
  it("validates quantities strictly within 1..MAX_CART_ITEM_QUANTITY", () => {
    assert.equal(isValidQuantity(1), true);
    assert.equal(isValidQuantity(MAX_CART_ITEM_QUANTITY), true);
    assert.equal(isValidQuantity(0), false);
    assert.equal(isValidQuantity(-2), false);
    assert.equal(isValidQuantity(1.5), false);
    assert.equal(isValidQuantity(NaN), false);
    assert.equal(isValidQuantity(MAX_CART_ITEM_QUANTITY + 1), false);
  });

  it("never falls back to MRP when sellingPrice is unconfirmed", () => {
    const pendingVariant = makeVariant({
      mrp: 1312.5,
      sellingPrice: null,
      pricingStatus: "pending_confirmation",
    });
    assert.equal(getEffectiveUnitPrice(pendingVariant), null);

    const confirmedVariant = makeVariant({
      mrp: 1312.5,
      sellingPrice: 1199,
      discountedPrice: null,
      pricingStatus: "confirmed",
    });
    assert.equal(getEffectiveUnitPrice(confirmedVariant), 1199);

    const discountedVariant = makeVariant({
      mrp: 1312.5,
      sellingPrice: 1199,
      discountedPrice: 1099,
      pricingStatus: "confirmed",
    });
    assert.equal(getEffectiveUnitPrice(discountedVariant), 1099);
  });

  it("prevents adding inactive, unpublished, or out-of-stock variants", () => {
    const activeProduct = makeProduct();
    assert.equal(
      isVariantAddable(activeProduct, makeVariant({ isActive: false })).allowed,
      false,
    );
    assert.equal(
      isVariantAddable(activeProduct, makeVariant({ availabilityStatus: "out_of_stock" }))
        .allowed,
      false,
    );
    assert.equal(
      isVariantAddable(activeProduct, makeVariant({ stockQuantity: 0 })).allowed,
      false,
    );
    assert.equal(
      isVariantAddable(makeProduct({ isPublished: false }), makeVariant()).allowed,
      false,
    );
    assert.equal(isVariantAddable(activeProduct, makeVariant()).allowed, true);
  });

  it("sanitizes corrupted or duplicate persisted cart entries safely", () => {
    const sanitized = sanitizePersistedCartItems([
      null,
      { productId: "p1", quantity: 0 },
      {
        productId: "prod-arowhey",
        productSlug: "arowhey-sugar-free-whey-protein-powder",
        productName: "AROWHEY++",
        brand: "AROWHEY++",
        variantId: "var-choc",
        variantSlug: "chocolate",
        flavour: "Chocolate",
        quantity: 2,
      },
      {
        productId: "prod-arowhey",
        productSlug: "arowhey-sugar-free-whey-protein-powder",
        productName: "AROWHEY++",
        brand: "AROWHEY++",
        variantId: "var-choc",
        variantSlug: "chocolate",
        flavour: "Chocolate",
        quantity: 3,
      },
    ]);

    assert.equal(sanitized.length, 1);
    assert.equal(sanitized[0].quantity, 5);
  });
});

describe("Zustand cart store & reconciliation", () => {
  let CART_STORAGE_KEY: string;
  let useCartStore: (typeof import("../src/stores/cartStore"))["useCartStore"];

  const chocolate = makeVariant();
  const kesar = makeVariant({
    _id: "var-kesar",
    flavour: "Kesar Elaichi",
    slug: "kesar-elaichi",
    sortOrder: 2,
  });
  const product = makeProduct({ variants: [chocolate, kesar] });

  before(async () => {
    const mod = await import("../src/stores/cartStore");
    CART_STORAGE_KEY = mod.CART_STORAGE_KEY;
    useCartStore = mod.useCartStore;
  });

  beforeEach(() => {
    memoryStorage.clear();
    useCartStore.getState().clearCart();
  });

  it("adds Chocolate and Kesar Elaichi independently and merges duplicate additions", () => {
    const res1 = useCartStore.getState().addItem(product, chocolate, 1);
    assert.equal(res1.ok, true);
    assert.equal(res1.updatedQuantity, 1);

    const res2 = useCartStore.getState().addItem(product, kesar, 2);
    assert.equal(res2.ok, true);
    assert.equal(res2.updatedQuantity, 2);

    const res3 = useCartStore.getState().addItem(product, chocolate, 2);
    assert.equal(res3.ok, true);
    assert.equal(res3.updatedQuantity, 3);

    const items = useCartStore.getState().items;
    assert.equal(items.length, 2);
    assert.equal(items[0].flavour, "Chocolate");
    assert.equal(items[0].quantity, 3);
    assert.equal(items[1].flavour, "Kesar Elaichi");
    assert.equal(items[1].quantity, 2);

    const persistedRaw = memoryStorage.get(CART_STORAGE_KEY);
    assert.ok(persistedRaw);
  });

  it("increments, decrements, removes items, and clears cart cleanly", () => {
    useCartStore.getState().addItem(product, chocolate, 1);
    useCartStore.getState().addItem(product, kesar, 1);

    assert.equal(useCartStore.getState().incrementQuantity(chocolate._id), true);
    assert.equal(useCartStore.getState().items[0].quantity, 2);

    assert.equal(useCartStore.getState().updateQuantity(chocolate._id, 0), false);
    assert.equal(useCartStore.getState().items[0].quantity, 2);

    useCartStore.getState().decrementQuantity(chocolate._id);
    assert.equal(useCartStore.getState().items[0].quantity, 1);

    // Decrementing quantity 1 removes the item
    useCartStore.getState().decrementQuantity(chocolate._id);
    assert.equal(useCartStore.getState().items.length, 1);
    assert.equal(useCartStore.getState().items[0].variantId, kesar._id);

    useCartStore.getState().removeItem(kesar._id);
    assert.equal(useCartStore.getState().items.length, 0);

    useCartStore.getState().addItem(product, chocolate, 2);
    useCartStore.getState().clearCart();
    assert.equal(useCartStore.getState().items.length, 0);
  });

  it("blocks checkout when pricing is pending confirmation or variant is removed/out-of-stock", () => {
    useCartStore.getState().addItem(product, chocolate, 2);
    const items = useCartStore.getState().items;

    // Pending pricing -> MRP total calculated, subtotal null, checkout blocked
    const pendingReconciled = items.map((item) => reconcileCartItem(item, product));
    const pendingSummary = calculateCartSummary(pendingReconciled);
    assert.equal(pendingSummary.totalItemsCount, 2);
    assert.equal(pendingSummary.mrpTotal, 2625);
    assert.equal(pendingSummary.subtotal, null);
    assert.equal(pendingSummary.canProceedToCheckout, false);

    // Removed variant -> marked unavailable, checkout blocked
    const productWithoutChocolate = makeProduct({ variants: [kesar] });
    const removedReconciled = items.map((item) =>
      reconcileCartItem(item, productWithoutChocolate),
    );
    const removedSummary = calculateCartSummary(removedReconciled);
    assert.equal(removedReconciled[0].issue, "variant_removed");
    assert.equal(removedSummary.hasUnavailableItems, true);
    assert.equal(removedSummary.canProceedToCheckout, false);

    // Confirmed pricing + in_stock -> checkout allowed
    const confirmedProduct = makeProduct({
      variants: [
        makeVariant({
          sellingPrice: 1150,
          pricingStatus: "confirmed",
          availabilityStatus: "in_stock",
          stockQuantity: 10,
        }),
      ],
    });
    const confirmedReconciled = items.map((item) =>
      reconcileCartItem(item, confirmedProduct),
    );
    const confirmedSummary = calculateCartSummary(confirmedReconciled);
    assert.equal(confirmedSummary.subtotal, 2300);
    assert.equal(confirmedSummary.canProceedToCheckout, true);
  });
});
