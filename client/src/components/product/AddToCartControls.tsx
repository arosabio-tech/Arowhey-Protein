"use client";

import { AlertCircle, CheckCircle2, Minus, Plus, ShoppingBag } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { getMaxQuantityForVariant, isVariantAddable } from "@/lib/cartUtils";
import { useCartStore } from "@/stores/cartStore";
import { Product, ProductVariant } from "@/types/product";

interface AddToCartControlsProps {
  product: Product;
  selectedVariant: ProductVariant | null;
}

export function AddToCartControls({
  product,
  selectedVariant,
}: AddToCartControlsProps) {
  const [quantity, setQuantity] = useState(1);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  const hasHydrated = useCartStore((state) => state.hasHydrated);
  const cartItems = useCartStore((state) => state.items);
  const addItem = useCartStore((state) => state.addItem);

  if (!selectedVariant) {
    return null;
  }

  const addable = isVariantAddable(product, selectedVariant);
  const maxAllowed = getMaxQuantityForVariant(selectedVariant);
  const existingItem = hasHydrated
    ? cartItems.find((item) => item.variantId === selectedVariant._id)
    : undefined;
  const currentInCartQty = existingItem?.quantity ?? 0;

  const handleDecrease = () => {
    setFeedback(null);
    setQuantity((prev) => Math.max(1, prev - 1));
  };

  const handleIncrease = () => {
    setFeedback(null);
    setQuantity((prev) => Math.min(maxAllowed, prev + 1));
  };

  const handleAddToCart = () => {
    const result = addItem(product, selectedVariant, quantity);
    if (!result.ok) {
      setFeedback({
        type: "error",
        message: result.reason ?? "Unable to add this variant to cart.",
      });
      return;
    }

    setFeedback({
      type: "success",
      message: `Added ${quantity} × ${selectedVariant.flavour} to cart (${result.updatedQuantity} in cart).`,
    });
    setQuantity(1);
  };

  return (
    <div className="space-y-3 border-t border-border-subtle pt-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-ink-secondary">
          Add to Cart — {selectedVariant.flavour}
        </span>
        {currentInCartQty > 0 && (
          <span className="font-mono text-xs text-ink-secondary">
            In cart: {currentInCartQty}
          </span>
        )}
      </div>

      <div className="flex flex-col gap-3 min-[460px]:flex-row min-[460px]:items-stretch">
        {/* Quantity Stepper */}
        <div
          className="inline-flex h-12 self-start items-center rounded-lg border border-border-strong bg-light min-[460px]:self-auto"
          aria-label="Quantity selector"
        >
          <button
            type="button"
            onClick={handleDecrease}
            disabled={!addable.allowed || quantity <= 1}
            aria-label="Decrease quantity"
            className="flex h-full w-11 items-center justify-center text-ink transition-colors hover:bg-surface rounded-l-lg disabled:opacity-40 disabled:pointer-events-none cursor-pointer"
          >
            <Minus className="h-4 w-4" aria-hidden="true" />
          </button>
          <span
            data-testid="pdp-quantity-value"
            className="min-w-10 text-center font-mono text-sm font-semibold text-ink"
          >
            {quantity}
          </span>
          <button
            type="button"
            onClick={handleIncrease}
            disabled={!addable.allowed || quantity >= maxAllowed}
            aria-label="Increase quantity"
            className="flex h-full w-11 items-center justify-center text-ink transition-colors hover:bg-surface rounded-r-lg disabled:opacity-40 disabled:pointer-events-none cursor-pointer"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <Button
          type="button"
          variant="primary"
          size="lg"
          disabled={!addable.allowed}
          onClick={handleAddToCart}
          className="w-full min-[460px]:flex-1"
          data-testid="add-to-cart-button"
        >
          <ShoppingBag className="h-4 w-4" aria-hidden="true" />
          {addable.allowed
            ? `Add ${selectedVariant.flavour} to Cart`
            : "Variant Unavailable"}
        </Button>
      </div>

      {!addable.allowed && addable.reason && (
        <div
          role="alert"
          className="flex items-center gap-2 rounded-lg border border-primary bg-light px-4 py-2.5 text-xs text-ink"
        >
          <AlertCircle className="h-4 w-4 shrink-0 text-navy" aria-hidden="true" />
          <span>{addable.reason}</span>
        </div>
      )}

      {feedback && (
        <div
          role="status"
          aria-live="polite"
          data-testid="add-to-cart-feedback"
          className={`flex flex-wrap items-center justify-between gap-3 rounded-lg border px-4 py-3 text-xs ${
            feedback.type === "success"
              ? "border-primary bg-light text-ink"
              : "border-navy bg-light text-navy"
          }`}
        >
          <div className="flex items-center gap-2">
            {feedback.type === "success" ? (
              <CheckCircle2 className="h-4 w-4 shrink-0 text-navy" aria-hidden="true" />
            ) : (
              <AlertCircle className="h-4 w-4 shrink-0 text-navy" aria-hidden="true" />
            )}
            <span className="font-medium">{feedback.message}</span>
          </div>

          {feedback.type === "success" && (
            <Link
              href="/cart"
              className="font-semibold text-navy underline underline-offset-4 hover:text-ink-secondary"
            >
              View Cart
            </Link>
          )}
        </div>
      )}
    </div>
  );
}
