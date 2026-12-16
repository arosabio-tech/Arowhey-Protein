"use client";

import { useCallback, useEffect } from "react";
import { useProductStore } from "@/stores/productStore";
import { ListProductsParams, ListVariantsParams } from "@/types/product";

export function useProducts(params?: ListProductsParams) {
  const products = useProductStore((state) => state.products);
  const pagination = useProductStore((state) => state.pagination);
  const isLoading = useProductStore((state) => state.productsLoading);
  const isLoaded = useProductStore((state) => state.productsLoaded);
  const error = useProductStore((state) => state.productsError);
  const loadProducts = useProductStore((state) => state.loadProducts);

  const serializedParams = JSON.stringify(params ?? {});

  useEffect(() => {
    const parsedParams = JSON.parse(serializedParams) as ListProductsParams;
    void loadProducts(parsedParams);
  }, [loadProducts, serializedParams]);

  const refetch = useCallback(() => {
    const parsedParams = JSON.parse(serializedParams) as ListProductsParams;
    return loadProducts(parsedParams, true);
  }, [loadProducts, serializedParams]);

  return {
    products,
    primaryProduct: products[0] ?? null,
    pagination,
    isLoading: isLoading || (!isLoaded && !error),
    isLoaded,
    error,
    refetch,
  };
}

export function useProductBySlug(slug: string, initialFlavourSlug?: string) {
  const product = useProductStore((state) => state.productsBySlug[slug] ?? null);
  const isLoading = useProductStore((state) => state.productLoadingBySlug[slug] ?? false);
  const error = useProductStore((state) => state.productErrorBySlug[slug] ?? null);
  const selectedVariantSlug = useProductStore(
    (state) => state.selectedVariantSlugByProduct[slug] ?? "",
  );
  const loadProductBySlug = useProductStore((state) => state.loadProductBySlug);
  const selectVariant = useProductStore((state) => state.selectVariant);

  useEffect(() => {
    if (!slug) {
      return;
    }
    void loadProductBySlug(slug);
  }, [loadProductBySlug, slug]);

  useEffect(() => {
    if (!product || !initialFlavourSlug) {
      return;
    }
    const matched = product.variants.find(
      (variant) =>
        variant.slug.toLowerCase() === initialFlavourSlug.toLowerCase() ||
        variant.flavour.toLowerCase() === initialFlavourSlug.toLowerCase(),
    );
    if (matched) {
      selectVariant(slug, matched.slug);
    }
  }, [initialFlavourSlug, product, selectVariant, slug]);

  const selectedVariant =
    product?.variants.find((variant) => variant.slug === selectedVariantSlug) ??
    product?.variants[0] ??
    null;

  const setSelectedVariant = useCallback(
    (variantSlug: string) => {
      selectVariant(slug, variantSlug);
    },
    [selectVariant, slug],
  );

  const refetch = useCallback(() => loadProductBySlug(slug, true), [loadProductBySlug, slug]);

  return {
    product,
    selectedVariant,
    setSelectedVariant,
    isLoading: isLoading || (!product && !error),
    error,
    refetch,
  };
}

export function useProductVariants(slug: string, params?: ListVariantsParams) {
  const variants = useProductStore((state) => state.variantsByProductSlug[slug] ?? []);
  const isLoading = useProductStore((state) => state.variantsLoadingBySlug[slug] ?? false);
  const error = useProductStore((state) => state.variantsErrorBySlug[slug] ?? null);
  const loadProductVariants = useProductStore((state) => state.loadProductVariants);

  const serializedParams = JSON.stringify(params ?? {});

  useEffect(() => {
    if (!slug) {
      return;
    }
    const parsedParams = JSON.parse(serializedParams) as ListVariantsParams;
    void loadProductVariants(slug, parsedParams);
  }, [loadProductVariants, serializedParams, slug]);

  const refetch = useCallback(() => {
    const parsedParams = JSON.parse(serializedParams) as ListVariantsParams;
    return loadProductVariants(slug, parsedParams, true);
  }, [loadProductVariants, serializedParams, slug]);

  return {
    variants,
    isLoading,
    error,
    refetch,
  };
}
