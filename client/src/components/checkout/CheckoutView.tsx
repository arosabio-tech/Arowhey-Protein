"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import {
  AlertCircle,
  ArrowLeft,
  CreditCard,
  Loader2,
  ShieldCheck,
  ShoppingBag,
  Truck,
  UserCheck,
} from "lucide-react";
import { AddressSection } from "@/components/checkout/AddressSection";
import { Button, ButtonLink } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { LoadingState } from "@/components/ui/LoadingState";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { getDemoDisplayUnitPrice } from "@/config/demoPricing";
import { useAuthSession } from "@/hooks/useAuth";
import { useReconciledCart } from "@/hooks/useCart";
import { formatCurrency } from "@/lib/formatters";
import { useCheckoutStore } from "@/stores/checkoutStore";

export function CheckoutView() {
  const router = useRouter();
  const { user, isInitialized, isLoadingSession } = useAuthSession();
  const {
    hasHydrated,
    items,
    summary: cartSummary,
    isLoadingCatalog,
  } = useReconciledCart();

  const selectedAddressId = useCheckoutStore((state) => state.selectedAddressId);
  const isValidatingCheckout = useCheckoutStore((state) => state.isValidatingCheckout);
  const serverCheckoutSummary = useCheckoutStore(
    (state) => state.serverCheckoutSummary,
  );
  const checkoutValidationError = useCheckoutStore(
    (state) => state.checkoutValidationError,
  );
  const loadAddresses = useCheckoutStore((state) => state.loadAddresses);
  const validateCheckout = useCheckoutStore((state) => state.validateCheckout);
  const clearCheckoutValidation = useCheckoutStore(
    (state) => state.clearCheckoutValidation,
  );

  // Enforce authenticated customer session on checkout
  useEffect(() => {
    if (isInitialized && !isLoadingSession && !user) {
      router.replace("/login?next=/checkout");
    }
  }, [isInitialized, isLoadingSession, user, router]);

  // Load saved delivery addresses for authenticated customer
  useEffect(() => {
    if (user && user.role === "customer") {
      void loadAddresses();
    }
  }, [user, loadAddresses]);

  // Run authoritative backend checkout validation when address & cart items are available
  useEffect(() => {
    if (
      hasHydrated &&
      user &&
      user.role === "customer" &&
      selectedAddressId &&
      items.length > 0
    ) {
      void validateCheckout(
        selectedAddressId,
        items.map((entry) => ({
          variantId: entry.item.variantId,
          quantity: entry.item.quantity,
        })),
      );
    } else {
      clearCheckoutValidation();
    }
  }, [
    hasHydrated,
    user,
    selectedAddressId,
    items,
    validateCheckout,
    clearCheckoutValidation,
  ]);

  if (!isInitialized || isLoadingSession) {
    return (
      <Container className="py-16">
        <LoadingState variant="card" label="Checking your customer session..." />
      </Container>
    );
  }

  if (!user) {
    return (
      <Container className="py-16">
        <LoadingState
          variant="card"
          label="Redirecting to customer sign in..."
        />
      </Container>
    );
  }

  if (user.role !== "customer") {
    return (
      <Container className="py-16">
        <div className="mx-auto max-w-lg space-y-4 rounded-2xl border border-border-strong bg-light p-8 text-center">
          <h1 className="font-display text-2xl font-semibold text-ink">
            Customer Account Required
          </h1>
          <p className="text-sm text-ink-secondary">
            Checkout and delivery addresses are restricted to customer accounts.
          </p>
          <ButtonLink href="/shop" variant="primary" size="md">
            Return to Storefront
          </ButtonLink>
        </div>
      </Container>
    );
  }

  return (
    <div>
      <section className="border-b border-border-subtle bg-light py-10 sm:py-12">
        <Container>
          <div className="flex flex-wrap items-end justify-between gap-4">
            <SectionHeading
              eyebrow="Protected Checkout"
              title="Checkout"
              description="Review your customer account details, choose a delivery address, and verify server-side order pricing."
            />
            <Link
              href="/cart"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-ink underline-offset-4 hover:underline"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              Back to Cart
            </Link>
          </div>
        </Container>
      </section>

      <section className="bg-surface py-12 sm:py-16">
        <Container>
          {!hasHydrated || isLoadingCatalog ? (
            <LoadingState variant="card" label="Loading checkout summary..." />
          ) : (
            <div className="grid gap-8 lg:grid-cols-12 lg:items-start">
              <div className="space-y-6 lg:col-span-7">
                <section
                  data-testid="checkout-customer-summary"
                  className="rounded-2xl border border-border-subtle bg-light/55 p-6 shadow-soft"
                >
                  <div className="flex items-center gap-2.5 border-b border-border-subtle pb-4">
                    <UserCheck className="h-5 w-5 text-navy" aria-hidden="true" />
                    <div>
                      <h2 className="font-display text-xl font-semibold text-ink">
                        Customer Details
                      </h2>
                      <p className="text-xs text-ink-muted">
                        Verified from your signed-in AROWHEY++ customer account.
                      </p>
                    </div>
                  </div>
                  <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-3">
                    <div>
                      <dt className="text-xs font-medium uppercase tracking-wide text-ink-muted">
                        Full Name
                      </dt>
                      <dd className="mt-0.5 font-semibold text-ink">
                        {user.fullName}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs font-medium uppercase tracking-wide text-ink-muted">
                        Email
                      </dt>
                      <dd className="mt-0.5 truncate text-ink-secondary">
                        {user.email}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs font-medium uppercase tracking-wide text-ink-muted">
                        Mobile
                      </dt>
                      <dd className="mt-0.5 font-mono text-ink-secondary">
                        +91 {user.mobileNumber}
                      </dd>
                    </div>
                  </dl>
                </section>

                <AddressSection
                  defaultRecipientName={user.fullName}
                  defaultMobileNumber={user.mobileNumber}
                />
              </div>

              <aside className="space-y-5 rounded-2xl border border-border-subtle bg-light p-6 shadow-soft lg:col-span-5">
                <div className="flex items-center justify-between border-b border-border-subtle pb-4">
                  <div className="flex items-center gap-2">
                    <ShoppingBag className="h-5 w-5 text-navy" aria-hidden="true" />
                    <h2 className="font-display text-xl font-semibold text-ink">
                      Order Summary
                    </h2>
                  </div>
                  <span className="font-mono text-xs font-semibold text-ink-secondary">
                    {cartSummary.totalItemsCount} pack(s)
                  </span>
                </div>

                {items.length === 0 ? (
                  <div className="space-y-4 py-4 text-center">
                    <p className="text-sm text-ink-secondary">
                      Your shopping cart is currently empty. Your saved delivery addresses remain linked to your account.
                    </p>
                    <ButtonLink href="/shop" variant="primary" size="md" className="w-full">
                      Browse AROWHEY++
                    </ButtonLink>
                  </div>
                ) : (
                  <>
                    <ul className="divide-y divide-border-subtle">
                      {items.map((entry) => {
                        const demoUnitPrice =
                          entry.lineSellingTotal === null
                            ? getDemoDisplayUnitPrice(
                                entry.item.variantSlug || entry.item.flavour,
                              )
                            : null;
                        const demoLineTotal =
                          demoUnitPrice !== null
                            ? demoUnitPrice * entry.item.quantity
                            : null;

                        return (
                          <li
                            key={entry.item.variantId}
                            className="flex items-start justify-between gap-3 py-3 text-sm"
                          >
                            <div>
                              <p className="font-semibold text-ink">
                                {entry.item.productName}
                              </p>
                              <p className="text-xs text-ink-secondary">
                                Flavour: {entry.item.flavour} · Qty: {entry.item.quantity}
                              </p>
                            </div>
                            <div className="text-right font-mono text-xs">
                              {entry.lineSellingTotal !== null ? (
                                <>
                                  <p className="text-ink-muted">
                                    {entry.lineMrpTotal !== null
                                      ? `MRP ${formatCurrency(entry.lineMrpTotal, entry.currency)}`
                                      : "MRP pending"}
                                  </p>
                                  <p className="font-semibold text-ink">
                                    {formatCurrency(entry.lineSellingTotal, entry.currency)}
                                  </p>
                                </>
                              ) : demoLineTotal !== null ? (
                                <>
                                  <p className="text-ink-muted">Demo display only</p>
                                  <p className="font-semibold text-ink">
                                    {formatCurrency(demoLineTotal, entry.currency)}
                                  </p>
                                </>
                              ) : (
                                <>
                                  <p className="text-ink-muted">
                                    {entry.lineMrpTotal !== null
                                      ? `MRP ${formatCurrency(entry.lineMrpTotal, entry.currency)}`
                                      : "MRP pending"}
                                  </p>
                                  <p className="font-semibold text-ink">Price pending</p>
                                </>
                              )}
                            </div>
                          </li>
                        );
                      })}
                    </ul>

                    {!selectedAddressId ? (
                      <div className="rounded-xl border border-border-subtle bg-surface p-4 text-xs text-ink-secondary">
                        Select or save an Indian delivery address to run authoritative server-side checkout validation.
                      </div>
                    ) : isValidatingCheckout ? (
                      <div className="flex items-center gap-2 rounded-xl border border-border-subtle bg-surface p-4 text-xs text-ink-secondary">
                        <Loader2 className="h-4 w-4 animate-spin text-navy" aria-hidden="true" />
                        <span>Validating stock and authoritative prices on server...</span>
                      </div>
                    ) : checkoutValidationError ? (
                      <div
                        role="alert"
                        data-testid="checkout-validation-error"
                        className="flex items-start gap-2.5 rounded-xl border border-border-strong bg-surface p-4 text-xs leading-relaxed text-ink"
                      >
                        <AlertCircle
                          className="mt-0.5 h-4 w-4 shrink-0 text-navy"
                          aria-hidden="true"
                        />
                        <div className="space-y-1">
                          <p className="font-semibold text-ink">
                            Server Checkout Validation
                          </p>
                          <p className="text-ink-secondary">
                            {checkoutValidationError}
                          </p>
                        </div>
                      </div>
                    ) : serverCheckoutSummary ? (
                      <div
                        data-testid="checkout-server-summary"
                        className="space-y-3 rounded-xl border border-border-subtle bg-surface p-4 text-sm"
                      >
                        <div className="flex justify-between text-ink-secondary">
                          <span>MRP Total</span>
                          <span className="font-mono">
                            {formatCurrency(
                              serverCheckoutSummary.pricing.mrpTotal,
                              serverCheckoutSummary.pricing.currency,
                            )}
                          </span>
                        </div>
                        <div className="flex justify-between font-semibold text-ink">
                          <span>Server-Calculated Subtotal</span>
                          <span className="font-mono">
                            {formatCurrency(
                              serverCheckoutSummary.pricing.subtotal,
                              serverCheckoutSummary.pricing.currency,
                            )}
                          </span>
                        </div>
                      </div>
                    ) : null}

                    <div className="flex items-start gap-2.5 rounded-xl border border-border-subtle bg-surface p-4 text-xs text-ink-secondary">
                      <Truck className="mt-0.5 h-4 w-4 shrink-0 text-navy" aria-hidden="true" />
                      <div className="space-y-0.5">
                        <p className="font-semibold text-ink">
                          Shipping Charges (Shiprocket Placeholder)
                        </p>
                        <p>
                          {serverCheckoutSummary?.shipping.message ??
                            "Courier serviceability and shipping charges will be computed once Shiprocket integration is enabled."}
                        </p>
                      </div>
                    </div>

                    <div className="space-y-2 pt-1">
                      <Button
                        type="button"
                        disabled
                        variant="primary"
                        size="lg"
                        className="w-full"
                        data-testid="continue-to-payment-placeholder"
                      >
                        <CreditCard className="h-4 w-4" aria-hidden="true" />
                        Continue to Payment (Pending Razorpay)
                      </Button>
                      <p className="flex items-start gap-1.5 text-xs text-ink-muted">
                        <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-navy" aria-hidden="true" />
                        Final payment via Razorpay and order placement will be enabled once pricing, stock, and gateway integration are approved.
                      </p>
                    </div>
                  </>
                )}
              </aside>
            </div>
          )}
        </Container>
      </section>
    </div>
  );
}
