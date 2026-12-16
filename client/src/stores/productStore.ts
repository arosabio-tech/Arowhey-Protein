"use client";

import { create } from "zustand";
import { ApiClientError, normalizeApiError } from "@/lib/apiClient";
import {
  fetchProductBySlug,
  fetchProducts,
  fetchProductVariants,
} from "@/services/productService";
import {
  ListProductsParams,
  ListVariantsParams,
  PaginationMeta,
  Product,
  ProductVariant,
} from "@/types/product";

export interface StoreErrorState {
  message: string;
  statusCode: number | null;
  isNetworkError: boolean;
}

interface ProductStoreState {
  products: Product[];
  pagination: PaginationMeta | null;
  productsLoaded: boolean;
  productsLoading: boolean;
  productsError: StoreErrorState | null;

  productsBySlug: Record<string, Product>;
  productLoadingBySlug: Record<string, boolean>;
  productErrorBySlug: Record<string, StoreErrorState | null>;

  variantsByProductSlug: Record<string, ProductVariant[]>;
  variantsLoadingBySlug: Record<string, boolean>;
  variantsErrorBySlug: Record<string, StoreErrorState | null>;

  selectedVariantSlugByProduct: Record<string, string>;

  loadProducts: (params?: ListProductsParams, force?: boolean) => Promise<void>;
  loadProductBySlug: (slug: string, force?: boolean) => Promise<void>;
  loadProductVariants: (
    slug: string,
    params?: ListVariantsParams,
    force?: boolean,
  ) => Promise<void>;
  selectVariant: (productSlug: string, variantSlug: string) => void;
}

const inFlightProductsRequests = new Map<string, Promise<void>>();
const inFlightProductBySlugRequests = new Map<string, Promise<void>>();
const inFlightVariantsRequests = new Map<string, Promise<void>>();

function toErrorState(error: unknown): StoreErrorState {
  const normalized: ApiClientError = normalizeApiError(error);
  return {
    message: normalized.message,
    statusCode: normalized.statusCode,
    isNetworkError: normalized.isNetworkError,
  };
}

export const useProductStore = create<ProductStoreState>((set, get) => ({
  products: [],
  pagination: null,
  productsLoaded: false,
  productsLoading: false,
  productsError: null,

  productsBySlug: {},
  productLoadingBySlug: {},
  productErrorBySlug: {},

  variantsByProductSlug: {},
  variantsLoadingBySlug: {},
  variantsErrorBySlug: {},

  selectedVariantSlugByProduct: {},

  loadProducts: async (params = {}, force = false) => {
    const state = get();
    const requestKey = JSON.stringify(params);

    if (!force && state.productsLoaded && requestKey === "{}") {
      return;
    }

    const existingPromise = inFlightProductsRequests.get(requestKey);
    if (existingPromise) {
      return existingPromise;
    }

    set({ productsLoading: true, productsError: null });

    const promise = (async () => {
      try {
        const data = await fetchProducts(params);
        const nextProductsBySlug = { ...get().productsBySlug };
        const nextVariantsBySlug = { ...get().variantsByProductSlug };

        for (const item of data.items) {
          nextProductsBySlug[item.slug] = item;
          nextVariantsBySlug[item.slug] = item.variants;
        }

        set({
          products: data.items,
          pagination: data.pagination,
          productsLoaded: true,
          productsLoading: false,
          productsError: null,
          productsBySlug: nextProductsBySlug,
          variantsByProductSlug: nextVariantsBySlug,
        });
      } catch (error) {
        set({
          productsLoading: false,
          productsError: toErrorState(error),
        });
      } finally {
        inFlightProductsRequests.delete(requestKey);
      }
    })();

    inFlightProductsRequests.set(requestKey, promise);
    return promise;
  },

  loadProductBySlug: async (slug: string, force = false) => {
    const state = get();
    if (!force && state.productsBySlug[slug]) {
      return;
    }

    const existingPromise = inFlightProductBySlugRequests.get(slug);
    if (existingPromise) {
      return existingPromise;
    }

    set((prev) => ({
      productLoadingBySlug: { ...prev.productLoadingBySlug, [slug]: true },
      productErrorBySlug: { ...prev.productErrorBySlug, [slug]: null },
    }));

    const promise = (async () => {
      try {
        const product = await fetchProductBySlug(slug);
        set((prev) => {
          const currentSelected = prev.selectedVariantSlugByProduct[slug];
          const hasMatchingVariant = product.variants.some(
            (v) => v.slug === currentSelected,
          );
          const defaultVariantSlug =
            hasMatchingVariant && currentSelected
              ? currentSelected
              : product.variants[0]?.slug ?? "";

          return {
            productsBySlug: { ...prev.productsBySlug, [slug]: product },
            variantsByProductSlug: {
              ...prev.variantsByProductSlug,
              [slug]: product.variants,
            },
            productLoadingBySlug: { ...prev.productLoadingBySlug, [slug]: false },
            productErrorBySlug: { ...prev.productErrorBySlug, [slug]: null },
            selectedVariantSlugByProduct: {
              ...prev.selectedVariantSlugByProduct,
              ...(defaultVariantSlug ? { [slug]: defaultVariantSlug } : {}),
            },
          };
        });
      } catch (error) {
        set((prev) => ({
          productLoadingBySlug: { ...prev.productLoadingBySlug, [slug]: false },
          productErrorBySlug: {
            ...prev.productErrorBySlug,
            [slug]: toErrorState(error),
          },
        }));
      } finally {
        inFlightProductBySlugRequests.delete(slug);
      }
    })();

    inFlightProductBySlugRequests.set(slug, promise);
    return promise;
  },

  loadProductVariants: async (
    slug: string,
    params: ListVariantsParams = {},
    force = false,
  ) => {
    const state = get();
    const requestKey = `${slug}:${JSON.stringify(params)}`;

    if (!force && state.variantsByProductSlug[slug] && Object.keys(params).length === 0) {
      return;
    }

    const existingPromise = inFlightVariantsRequests.get(requestKey);
    if (existingPromise) {
      return existingPromise;
    }

    set((prev) => ({
      variantsLoadingBySlug: { ...prev.variantsLoadingBySlug, [slug]: true },
      variantsErrorBySlug: { ...prev.variantsErrorBySlug, [slug]: null },
    }));

    const promise = (async () => {
      try {
        const data = await fetchProductVariants(slug, params);
        set((prev) => ({
          variantsByProductSlug: {
            ...prev.variantsByProductSlug,
            [slug]: data.variants,
          },
          variantsLoadingBySlug: { ...prev.variantsLoadingBySlug, [slug]: false },
          variantsErrorBySlug: { ...prev.variantsErrorBySlug, [slug]: null },
        }));
      } catch (error) {
        set((prev) => ({
          variantsLoadingBySlug: { ...prev.variantsLoadingBySlug, [slug]: false },
          variantsErrorBySlug: {
            ...prev.variantsErrorBySlug,
            [slug]: toErrorState(error),
          },
        }));
      } finally {
        inFlightVariantsRequests.delete(requestKey);
      }
    })();

    inFlightVariantsRequests.set(requestKey, promise);
    return promise;
  },

  selectVariant: (productSlug: string, variantSlug: string) => {
    set((prev) => ({
      selectedVariantSlugByProduct: {
        ...prev.selectedVariantSlugByProduct,
        [productSlug]: variantSlug,
      },
    }));
  },
}));
