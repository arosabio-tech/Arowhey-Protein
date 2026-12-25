"use client";

import { useEffect } from "react";
import { AlertTriangle, Clock, Package, RefreshCw } from "lucide-react";
import { OrderEmptyState } from "@/components/account/OrderEmptyState";
import { Button, ButtonLink } from "@/components/ui/Button";
import { useAuthSession } from "@/hooks/useAuth";
import { formatCurrency } from "@/lib/formatters";
import { useOrderStore } from "@/stores/orderStore";

function formatOrderDate(value: string): string {
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) {
    return value;
  }
  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(parsed);
}

export function OrderHistoryView() {
  const { user } = useAuthSession();
  const orders = useOrderStore((state) => state.orders);
  const status = useOrderStore((state) => state.status);
  const errorMessage = useOrderStore((state) => state.errorMessage);
  const unavailableMessage = useOrderStore((state) => state.unavailableMessage);
  const loadOrders = useOrderStore((state) => state.loadOrders);

  useEffect(() => {
    if (user?.role === "customer" && status === "idle") {
      void loadOrders();
    }
  }, [user, status, loadOrders]);

  if (status === "idle" || status === "loading") {
    return (
      <div
        role="status"
        aria-live="polite"
        data-testid="orders-loading-state"
        className="space-y-4"
      >
        <div className="h-28 animate-pulse rounded-2xl border border-border-subtle bg-light/60" />
        <div className="h-28 animate-pulse rounded-2xl border border-border-subtle bg-light/60" />
        <span className="sr-only">Loading your order history...</span>
      </div>
    );
  }

  if (status === "error") {
    return (
      <div
        role="alert"
        data-testid="orders-error-state"
        className="mx-auto max-w-2xl rounded-2xl border border-border-strong bg-surface p-8 text-center shadow-soft space-y-4"
      >
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-light text-navy">
          <AlertTriangle className="h-5 w-5" aria-hidden="true" />
        </div>
        <h2 className="font-display text-2xl font-semibold text-ink">
          Unable to Load Order History
        </h2>
        <p className="mx-auto max-w-md text-sm leading-relaxed text-ink-secondary">
          {errorMessage ?? "Something went wrong while retrieving your orders."}
        </p>
        <div className="flex flex-wrap justify-center gap-3 pt-2">
          <Button
            type="button"
            variant="primary"
            size="md"
            onClick={() => void loadOrders()}
            data-testid="orders-retry-button"
          >
            <RefreshCw className="h-4 w-4" aria-hidden="true" />
            Retry
          </Button>
          <ButtonLink href="/shop" variant="outline" size="md">
            Start Shopping
          </ButtonLink>
        </div>
      </div>
    );
  }

  if (status === "unavailable") {
    return (
      <div
        data-testid="orders-unavailable-state"
        className="mx-auto max-w-2xl rounded-2xl border border-border-subtle bg-light/70 px-6 py-12 text-center shadow-soft sm:px-10 space-y-4"
      >
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-surface text-navy shadow-soft">
          <Clock className="h-6 w-6" aria-hidden="true" />
        </div>
        <h2 className="font-display text-2xl font-semibold text-ink">
          Order History Service Pending Integration
        </h2>
        <p className="mx-auto max-w-lg text-sm leading-relaxed text-ink-secondary">
          {unavailableMessage ??
            "The backend order history endpoint has not been enabled yet. Once checkout placement and order tracking are activated, your real orders will appear here."}
        </p>
        <div className="flex flex-wrap justify-center gap-3 pt-2">
          <ButtonLink href="/shop" variant="primary" size="md">
            Start Shopping
          </ButtonLink>
          <Button
            type="button"
            variant="outline"
            size="md"
            onClick={() => void loadOrders()}
            className="bg-surface"
            data-testid="orders-retry-button"
          >
            <RefreshCw className="h-4 w-4" aria-hidden="true" />
            Retry
          </Button>
        </div>
      </div>
    );
  }

  if (orders.length === 0) {
    return <OrderEmptyState />;
  }

  return (
    <div className="space-y-4" data-testid="orders-list">
      {orders.map((order) => (
        <article
          key={order.id}
          className="rounded-2xl border border-border-subtle bg-light/55 p-6 shadow-soft space-y-4"
        >
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-border-subtle pb-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <Package className="h-4 w-4 text-navy" aria-hidden="true" />
                <p className="font-mono text-sm font-semibold text-ink">
                  {order.orderNumber}
                </p>
              </div>
              <p className="text-xs text-ink-muted">
                Placed on {formatOrderDate(order.createdAt)}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {order.paymentStatus && (
                <span className="rounded-full border border-border-subtle bg-surface px-3 py-1 text-xs font-medium text-ink-secondary">
                  Payment: {order.paymentStatus}
                </span>
              )}
              {order.orderStatus && (
                <span className="rounded-full bg-navy px-3 py-1 text-xs font-semibold text-inverse">
                  {order.orderStatus}
                </span>
              )}
            </div>
          </div>

          <ul className="divide-y divide-border-subtle">
            {order.items.map((item) => (
              <li
                key={`${order.id}-${item.variantId}-${item.flavour}`}
                className="flex flex-wrap items-center justify-between gap-3 py-2.5 text-sm"
              >
                <div>
                  <p className="font-semibold text-ink">{item.productName}</p>
                  <p className="text-xs text-ink-secondary">
                    Flavour: {item.flavour} · Quantity: {item.quantity}
                  </p>
                </div>
                <p className="font-mono text-xs font-semibold text-ink">
                  {formatCurrency(item.lineTotal, order.currency)}
                </p>
              </li>
            ))}
          </ul>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border-subtle pt-3 text-sm">
            <p className="font-semibold text-ink">
              Total:{" "}
              <span className="font-mono">
                {formatCurrency(order.totalAmount, order.currency)}
              </span>
            </p>
            {order.detailsHref && (
              <ButtonLink href={order.detailsHref} variant="outline" size="sm">
                View Details
              </ButtonLink>
            )}
          </div>
        </article>
      ))}
    </div>
  );
}
