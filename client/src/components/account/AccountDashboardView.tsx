"use client";

import Link from "next/link";
import { useEffect } from "react";
import {
  ArrowRight,
  Calendar,
  Mail,
  MapPin,
  Package,
  Phone,
  ShoppingBag,
  User,
} from "lucide-react";
import { Button, ButtonLink } from "@/components/ui/Button";
import { useAuthSession } from "@/hooks/useAuth";
import { formatCurrency } from "@/lib/formatters";
import { useCheckoutStore } from "@/stores/checkoutStore";
import { useOrderStore } from "@/stores/orderStore";

function formatAccountDate(isoDate: string): string | null {
  const parsed = new Date(isoDate);
  if (Number.isNaN(parsed.getTime())) {
    return null;
  }
  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(parsed);
}

export function AccountDashboardView() {
  const { user } = useAuthSession();
  const addresses = useCheckoutStore((state) => state.addresses);
  const isLoadingAddresses = useCheckoutStore((state) => state.isLoadingAddresses);
  const loadAddresses = useCheckoutStore((state) => state.loadAddresses);

  const orders = useOrderStore((state) => state.orders);
  const orderStatus = useOrderStore((state) => state.status);
  const orderError = useOrderStore((state) => state.errorMessage);
  const unavailableMessage = useOrderStore((state) => state.unavailableMessage);
  const loadOrders = useOrderStore((state) => state.loadOrders);

  useEffect(() => {
    if (user?.role === "customer") {
      void loadAddresses();
      if (orderStatus === "idle") {
        void loadOrders();
      }
    }
  }, [user, loadAddresses, orderStatus, loadOrders]);

  if (!user) {
    return null;
  }

  const memberSince = formatAccountDate(user.createdAt);
  const defaultAddress =
    addresses.find((address) => address.isDefault) ?? addresses[0] ?? null;

  return (
    <div className="grid gap-8 lg:grid-cols-12 lg:items-start">
      {/* Primary Column: Account Overview + Order Overview */}
      <div className="space-y-6 lg:col-span-7">
        {/* Account Overview */}
        <section
          data-testid="dashboard-account-overview"
          className="rounded-2xl border border-border-subtle bg-light/55 p-6 shadow-soft sm:p-7"
        >
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border-subtle pb-4">
            <div className="flex items-center gap-2.5">
              <User className="h-5 w-5 text-navy" aria-hidden="true" />
              <h2 className="font-display text-xl font-semibold text-ink">
                Account Overview
              </h2>
            </div>
            <Link
              href="/account/profile"
              className="inline-flex items-center gap-1 text-sm font-semibold text-navy underline-offset-4 hover:underline"
            >
              Manage details
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>

          <dl className="mt-5 grid gap-4 text-sm sm:grid-cols-2">
            <div className="rounded-xl border border-border-subtle bg-surface p-4">
              <dt className="text-xs font-medium uppercase tracking-wide text-ink-muted">
                Full Name
              </dt>
              <dd className="mt-1 font-semibold text-ink">{user.fullName}</dd>
            </div>

            <div className="rounded-xl border border-border-subtle bg-surface p-4">
              <dt className="flex items-center gap-1.5 text-xs font-medium uppercase tracking-wide text-ink-muted">
                <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                Registered Email
              </dt>
              <dd className="mt-1 break-all font-medium text-ink-secondary">
                {user.email}
              </dd>
            </div>

            <div className="rounded-xl border border-border-subtle bg-surface p-4">
              <dt className="flex items-center gap-1.5 text-xs font-medium uppercase tracking-wide text-ink-muted">
                <Phone className="h-3.5 w-3.5" aria-hidden="true" />
                Mobile Number
              </dt>
              <dd className="mt-1 font-mono font-medium text-ink-secondary">
                +91 {user.mobileNumber}
              </dd>
            </div>

            {memberSince && (
              <div className="rounded-xl border border-border-subtle bg-surface p-4">
                <dt className="flex items-center gap-1.5 text-xs font-medium uppercase tracking-wide text-ink-muted">
                  <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                  Account Created
                </dt>
                <dd className="mt-1 font-medium text-ink-secondary">
                  {memberSince}
                </dd>
              </div>
            )}
          </dl>
        </section>

        {/* Order Overview */}
        <section
          data-testid="dashboard-order-overview"
          className="rounded-2xl border border-border-subtle bg-light/55 p-6 shadow-soft sm:p-7"
        >
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border-subtle pb-4">
            <div className="flex items-center gap-2.5">
              <Package className="h-5 w-5 text-navy" aria-hidden="true" />
              <h2 className="font-display text-xl font-semibold text-ink">
                Recent Orders
              </h2>
            </div>
            <Link
              href="/account/orders"
              className="inline-flex items-center gap-1 text-sm font-semibold text-navy underline-offset-4 hover:underline"
            >
              View Order History
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>

          <div className="mt-5">
            {orderStatus === "idle" || orderStatus === "loading" ? (
              <div className="space-y-3" role="status" aria-live="polite">
                <div className="h-16 animate-pulse rounded-xl bg-surface" />
                <div className="h-16 animate-pulse rounded-xl bg-surface" />
                <span className="sr-only">Loading recent orders...</span>
              </div>
            ) : orderStatus === "error" ? (
              <div className="rounded-xl border border-border-strong bg-surface p-5 text-sm space-y-3">
                <p className="font-medium text-ink">
                  {orderError ?? "Unable to load recent orders."}
                </p>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => void loadOrders()}
                >
                  Retry
                </Button>
              </div>
            ) : orderStatus === "unavailable" ? (
              <div className="rounded-xl border border-border-subtle bg-surface p-5 text-sm text-ink-secondary space-y-2">
                <p className="font-semibold text-ink">
                  Order History Pending Integration
                </p>
                <p>
                  {unavailableMessage ??
                    "Order history will appear here once order placement is enabled."}
                </p>
              </div>
            ) : orders.length === 0 ? (
              <div className="rounded-xl border border-border-subtle bg-surface p-5 text-sm text-ink-secondary space-y-3">
                <p className="font-semibold text-ink">No orders yet</p>
                <p>
                  You haven&apos;t placed any orders yet. Your orders will appear here once you make a purchase.
                </p>
              </div>
            ) : (
              <ul className="space-y-3">
                {orders.slice(0, 3).map((order) => (
                  <li
                    key={order.id}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border-subtle bg-surface p-4 text-sm"
                  >
                    <div>
                      <p className="font-mono font-semibold text-ink">
                        {order.orderNumber}
                      </p>
                      <p className="text-xs text-ink-secondary">
                        {order.items
                          .map((item) => `${item.productName} (${item.flavour}) × ${item.quantity}`)
                          .join(", ")}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="font-mono font-semibold text-ink">
                        {formatCurrency(order.totalAmount, order.currency)}
                      </p>
                      {order.orderStatus && (
                        <p className="text-xs text-ink-muted">{order.orderStatus}</p>
                      )}
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>
      </div>

      {/* Secondary Panel: Saved Addresses & Shopping Shortcut */}
      <aside className="space-y-6 lg:col-span-5">
        <section className="rounded-2xl border border-border-subtle bg-light p-6 shadow-soft space-y-4">
          <div className="flex items-center justify-between border-b border-border-subtle pb-3.5">
            <div className="flex items-center gap-2">
              <MapPin className="h-5 w-5 text-navy" aria-hidden="true" />
              <h2 className="font-display text-lg font-semibold text-ink">
                Saved Addresses
              </h2>
            </div>
            <Link
              href="/account/profile"
              className="text-xs font-semibold text-navy underline-offset-4 hover:underline"
            >
              Manage
            </Link>
          </div>

          {isLoadingAddresses ? (
            <div className="h-20 animate-pulse rounded-xl bg-surface" />
          ) : defaultAddress ? (
            <div className="rounded-xl border border-border-subtle bg-surface p-4 text-sm space-y-1">
              <div className="flex items-center justify-between gap-2">
                <p className="font-semibold text-ink">{defaultAddress.fullName}</p>
                <span className="rounded bg-light px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-navy">
                  {addresses.length} saved
                </span>
              </div>
              <p className="text-xs text-ink-secondary">
                {defaultAddress.houseFlatBuilding}, {defaultAddress.streetAreaLocality}
              </p>
              <p className="text-xs text-ink-secondary">
                {defaultAddress.city}, {defaultAddress.state} -{" "}
                <span className="font-mono font-semibold text-ink">
                  {defaultAddress.pinCode}
                </span>
              </p>
            </div>
          ) : (
            <p className="text-sm text-ink-secondary">
              No saved delivery addresses yet. Add one in your Account tab for faster checkout.
            </p>
          )}
        </section>

        <section className="rounded-2xl border border-border-subtle bg-navy p-6 text-inverse shadow-soft space-y-4">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="h-5 w-5 text-primary" aria-hidden="true" />
            <h2 className="font-display text-xl font-semibold text-inverse">
              Explore AROWHEY++
            </h2>
          </div>
          <p className="text-sm leading-relaxed text-light/85">
            Browse AROWHEY++ Sugar-Free Whey Protein Powder in Chocolate and Kesar Elaichi single-serving sachets.
          </p>
          <div className="flex flex-col gap-2.5 sm:flex-row">
            <ButtonLink href="/shop" variant="primary" size="md" className="w-full sm:w-auto">
              Shop Now
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </ButtonLink>
            <ButtonLink
              href="/cart"
              variant="outlineInverse"
              size="md"
              className="w-full sm:w-auto"
            >
              View Cart
            </ButtonLink>
          </div>
        </section>
      </aside>
    </div>
  );
}
