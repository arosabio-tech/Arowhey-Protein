"use client";

import { RefreshCw, ShoppingBag, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { Button, ButtonLink } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { LoadingState } from "@/components/ui/LoadingState";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { useReconciledCart } from "@/hooks/useCart";
import { CartItemRow } from "./CartItemRow";
import { CartSummaryPanel } from "./CartSummaryPanel";

export function CartView() {
  const router = useRouter();
  const {
    hasHydrated,
    items,
    summary,
    isLoadingCatalog,
    catalogNetworkError,
    refetchCatalog,
    updateQuantity,
    incrementQuantity,
    decrementQuantity,
    removeItem,
    clearCart,
  } = useReconciledCart();

  return (
    <div>
      {/* Page Header Band */}
      <section className="bg-light border-b border-border-subtle py-12 sm:py-16">
        <Container className="flex flex-wrap items-end justify-between gap-4">
          <SectionHeading
            eyebrow="Your Selection"
            title="Shopping Cart"
            description="Review your selected AROWHEY++ flavour packs before proceeding to checkout."
          />
          {hasHydrated && items.length > 0 && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={clearCart}
              className="bg-surface"
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              Clear Cart
            </Button>
          )}
        </Container>
      </section>

      <section className="bg-surface py-12 sm:py-16 lg:py-20">
        <Container>
          {!hasHydrated ? (
            <LoadingState variant="card" label="Restoring your shopping cart..." />
          ) : items.length === 0 ? (
            <div
              data-testid="empty-cart-state"
              className="mx-auto max-w-xl rounded-xl border border-border-subtle bg-light p-8 text-center shadow-soft sm:p-12"
            >
              <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-surface text-navy border border-border-subtle">
                <ShoppingBag className="h-6 w-6" aria-hidden="true" />
              </div>
              <h2 className="font-display text-2xl font-semibold text-ink sm:text-3xl">
                Your Cart Is Empty
              </h2>
              <p className="mt-2.5 text-sm leading-relaxed text-ink-secondary">
                Select Chocolate or Kesar Elaichi from AROWHEY++ Sugar-Free Whey Protein Powder to add packs to your cart.
              </p>
              <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                <ButtonLink href="/shop" variant="primary" size="lg">
                  Continue Shopping
                </ButtonLink>
                <ButtonLink
                  href="/products/arowhey-sugar-free-whey-protein-powder"
                  variant="outline"
                  size="lg"
                  className="bg-surface"
                >
                  View Product Details
                </ButtonLink>
              </div>
            </div>
          ) : (
            <div className="space-y-6">
              {catalogNetworkError && (
                <div
                  role="alert"
                  className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-primary bg-light p-4 text-sm text-ink"
                >
                  <span>{catalogNetworkError.message}</span>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => void refetchCatalog()}
                    className="bg-surface"
                  >
                    <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                    Retry Sync
                  </Button>
                </div>
              )}

              {isLoadingCatalog && (
                <LoadingState
                  variant="inline"
                  label="Verifying authoritative pricing and variant availability..."
                />
              )}

              <div className="grid gap-8 lg:grid-cols-12 lg:items-start">
                <div className="lg:col-span-8 border-b border-border-subtle">
                  {items.map((entry) => (
                    <CartItemRow
                      key={entry.item.variantId}
                      entry={entry}
                      onIncrement={incrementQuantity}
                      onDecrement={decrementQuantity}
                      onUpdateQuantity={updateQuantity}
                      onRemove={removeItem}
                    />
                  ))}
                </div>

                <div className="lg:col-span-4">
                  <CartSummaryPanel
                    summary={summary}
                    items={items}
                    onProceedToCheckout={() => router.push("/checkout")}
                  />
                </div>
              </div>
            </div>
          )}
        </Container>
      </section>
    </div>
  );
}
