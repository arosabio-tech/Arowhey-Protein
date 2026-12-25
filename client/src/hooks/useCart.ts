"use client";

import { useEffect, useMemo } from "react";
import { calculateCartSummary, reconcileCartItem } from "@/lib/cartUtils";
import { useCartStore } from "@/stores/cartStore";
import { useProductStore } from "@/stores/productStore";

export function useCartCount() {
  const hasHydrated = useCartStore((state) => state.hasHydrated);
  const setHasHydrated = useCartStore((state) => state.setHasHydrated);
  const items = useCartStore((state) => state.items);

  useEffect(() => {
    if (!hasHydrated) {
      setHasHydrated(true);
    }
  }, [hasHydrated, setHasHydrated]);

  const count = useMemo(
    () => (hasHydrated ? items.reduce((sum, item) => sum + item.quantity, 0) : 0),
    [hasHydrated, items],
  );

  return {
    count,
    hasHydrated,
  };
}

export function useReconciledCart() {
  const hasHydrated = useCartStore((state) => state.hasHydrated);
  const setHasHydrated = useCartStore((state) => state.setHasHydrated);
  const items = useCartStore((state) => state.items);

  useEffect(() => {
    if (!hasHydrated) {
      setHasHydrated(true);
    }
  }, [hasHydrated, setHasHydrated]);
  const updateQuantity = useCartStore((state) => state.updateQuantity);
  const incrementQuantity = useCartStore((state) => state.incrementQuantity);
  const decrementQuantity = useCartStore((state) => state.decrementQuantity);
  const removeItem = useCartStore((state) => state.removeItem);
  const clearCart = useCartStore((state) => state.clearCart);

  const productsBySlug = useProductStore((state) => state.productsBySlug);
  const productLoadingBySlug = useProductStore((state) => state.productLoadingBySlug);
  const productErrorBySlug = useProductStore((state) => state.productErrorBySlug);
  const loadProductBySlug = useProductStore((state) => state.loadProductBySlug);

  const uniqueSlugs = useMemo(
    () => Array.from(new Set(items.map((item) => item.productSlug))),
    [items],
  );

  useEffect(() => {
    if (!hasHydrated) {
      return;
    }
    for (const slug of uniqueSlugs) {
      void loadProductBySlug(slug);
    }
  }, [hasHydrated, loadProductBySlug, uniqueSlugs]);

  const isLoadingCatalog =
    hasHydrated &&
    uniqueSlugs.some(
      (slug) =>
        Boolean(productLoadingBySlug[slug]) ||
        (!productsBySlug[slug] && !productErrorBySlug[slug]),
    );

  const catalogNetworkError = useMemo(() => {
    for (const slug of uniqueSlugs) {
      const err = productErrorBySlug[slug];
      if (err && (err.isNetworkError || err.statusCode !== 404)) {
        return err;
      }
    }
    return null;
  }, [productErrorBySlug, uniqueSlugs]);

  const reconciledItems = useMemo(() => {
    if (!hasHydrated) {
      return [];
    }

    return items.map((item) => {
      const product = productsBySlug[item.productSlug] ?? null;
      const err = productErrorBySlug[item.productSlug];
      const isMissing404 = err?.statusCode === 404;
      return reconcileCartItem(item, product, isMissing404);
    });
  }, [hasHydrated, items, productErrorBySlug, productsBySlug]);

  const summary = useMemo(
    () => calculateCartSummary(reconciledItems),
    [reconciledItems],
  );

  const refetchCatalog = async () => {
    await Promise.all(uniqueSlugs.map((slug) => loadProductBySlug(slug, true)));
  };

  return {
    hasHydrated,
    items: reconciledItems,
    summary,
    isLoadingCatalog,
    catalogNetworkError,
    refetchCatalog,
    updateQuantity,
    incrementQuantity,
    decrementQuantity,
    removeItem,
    clearCart,
  };
}
