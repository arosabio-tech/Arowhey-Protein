"use client";

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import {
  getMaxQuantityForVariant,
  isValidQuantity,
  isVariantAddable,
  MAX_CART_ITEM_QUANTITY,
  sanitizePersistedCartItems,
} from "@/lib/cartUtils";
import { AddToCartResult, CartItem } from "@/types/cart";
import { Product, ProductVariant } from "@/types/product";

export const CART_STORAGE_KEY = "arowhey_cart_v1";

interface CartStoreState {
  items: CartItem[];
  hasHydrated: boolean;

  setHasHydrated: (hydrated: boolean) => void;
  addItem: (
    product: Product,
    variant: ProductVariant,
    quantity?: number,
  ) => AddToCartResult;
  updateQuantity: (
    variantId: string,
    quantity: number,
    maxAllowed?: number,
  ) => boolean;
  incrementQuantity: (variantId: string, maxAllowed?: number) => boolean;
  decrementQuantity: (variantId: string) => void;
  removeItem: (variantId: string) => void;
  clearCart: () => void;
}

export const useCartStore = create<CartStoreState>()(
  persist(
    (set, get) => ({
      items: [],
      hasHydrated: false,

      setHasHydrated: (hydrated) => set({ hasHydrated: hydrated }),

      addItem: (product, variant, quantity = 1) => {
        if (!isValidQuantity(quantity)) {
          return {
            ok: false,
            reason: `Please select a valid quantity between 1 and ${MAX_CART_ITEM_QUANTITY}.`,
          };
        }

        const availability = isVariantAddable(product, variant);
        if (!availability.allowed) {
          return {
            ok: false,
            reason: availability.reason,
          };
        }

        const maxAllowed = getMaxQuantityForVariant(variant);
        const existingItem = get().items.find(
          (item) => item.variantId === variant._id,
        );
        const nextQuantity = (existingItem?.quantity ?? 0) + quantity;

        if (nextQuantity > maxAllowed) {
          return {
            ok: false,
            reason: `Maximum ${maxAllowed} pack(s) allowed per order for ${variant.flavour}.`,
          };
        }

        set((state) => {
          const exists = state.items.some((item) => item.variantId === variant._id);
          if (exists) {
            return {
              items: state.items.map((item) =>
                item.variantId === variant._id
                  ? {
                      ...item,
                      productName: product.name,
                      productSlug: product.slug,
                      variantSlug: variant.slug,
                      flavour: variant.flavour,
                      netWeight: variant.netWeight,
                      packaging: variant.packaging,
                      quantity: nextQuantity,
                    }
                  : item,
              ),
            };
          }

          const newItem: CartItem = {
            productId: product._id,
            productSlug: product.slug,
            productName: product.name,
            brand: product.brand,
            variantId: variant._id,
            variantSlug: variant.slug,
            flavour: variant.flavour,
            netWeight: variant.netWeight,
            packaging: variant.packaging,
            quantity: nextQuantity,
            addedAt: new Date().toISOString(),
          };

          return {
            items: [...state.items, newItem],
          };
        });

        return {
          ok: true,
          updatedQuantity: nextQuantity,
        };
      },

      updateQuantity: (variantId, quantity, maxAllowed = MAX_CART_ITEM_QUANTITY) => {
        if (!Number.isInteger(quantity) || quantity < 1 || quantity > maxAllowed) {
          return false;
        }

        const exists = get().items.some((item) => item.variantId === variantId);
        if (!exists) {
          return false;
        }

        set((state) => ({
          items: state.items.map((item) =>
            item.variantId === variantId ? { ...item, quantity } : item,
          ),
        }));

        return true;
      },

      incrementQuantity: (variantId, maxAllowed = MAX_CART_ITEM_QUANTITY) => {
        const target = get().items.find((item) => item.variantId === variantId);
        if (!target) {
          return false;
        }
        return get().updateQuantity(variantId, target.quantity + 1, maxAllowed);
      },

      decrementQuantity: (variantId) => {
        const target = get().items.find((item) => item.variantId === variantId);
        if (!target) {
          return;
        }
        if (target.quantity <= 1) {
          get().removeItem(variantId);
          return;
        }
        get().updateQuantity(variantId, target.quantity - 1);
      },

      removeItem: (variantId) => {
        set((state) => ({
          items: state.items.filter((item) => item.variantId !== variantId),
        }));
      },

      clearCart: () => {
        set({ items: [] });
      },
    }),
    {
      name: CART_STORAGE_KEY,
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({ items: state.items }),
      merge: (persistedState, currentState) => {
        const persisted = persistedState as { items?: unknown } | undefined;
        return {
          ...currentState,
          items: sanitizePersistedCartItems(persisted?.items),
        };
      },
      onRehydrateStorage: () => (state) => {
        state?.setHasHydrated(true);
      },
    },
  ),
);
