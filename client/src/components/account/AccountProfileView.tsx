"use client";

import Link from "next/link";
import { useEffect } from "react";
import { KeyRound, ShieldCheck, UserCheck } from "lucide-react";
import { AddressSection } from "@/components/checkout/AddressSection";
import { useAuthSession } from "@/hooks/useAuth";
import { useCheckoutStore } from "@/stores/checkoutStore";

export function AccountProfileView() {
  const { user } = useAuthSession();
  const loadAddresses = useCheckoutStore((state) => state.loadAddresses);

  useEffect(() => {
    if (user?.role === "customer") {
      void loadAddresses();
    }
  }, [user, loadAddresses]);

  if (!user) {
    return null;
  }

  return (
    <div className="space-y-8">
      {/* Personal Details */}
      <section
        data-testid="account-personal-details"
        className="rounded-2xl border border-border-subtle bg-light/55 p-6 shadow-soft sm:p-7 space-y-5"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border-subtle pb-4">
          <div className="flex items-center gap-2.5">
            <UserCheck className="h-5 w-5 text-navy" aria-hidden="true" />
            <div>
              <h2 className="font-display text-xl font-semibold text-ink">
                Personal Details
              </h2>
              <p className="text-xs text-ink-muted">
                Verified customer profile details from your signed-in account.
              </p>
            </div>
          </div>

          <Link
            href="/forgot-password"
            className="inline-flex items-center gap-1.5 rounded-lg border border-border-subtle bg-surface px-3.5 py-2 text-xs font-semibold text-navy transition-colors hover:border-border-strong hover:bg-light"
          >
            <KeyRound className="h-3.5 w-3.5" aria-hidden="true" />
            Reset Password
          </Link>
        </div>

        <dl className="grid gap-4 text-sm sm:grid-cols-3">
          <div className="rounded-xl border border-border-subtle bg-surface p-4">
            <dt className="text-xs font-medium uppercase tracking-wide text-ink-muted">
              Full Name
            </dt>
            <dd className="mt-1 font-semibold text-ink">{user.fullName}</dd>
          </div>

          <div className="rounded-xl border border-border-subtle bg-surface p-4">
            <dt className="text-xs font-medium uppercase tracking-wide text-ink-muted">
              Email Address
            </dt>
            <dd className="mt-1 break-all font-medium text-ink-secondary">
              {user.email}
            </dd>
          </div>

          <div className="rounded-xl border border-border-subtle bg-surface p-4">
            <dt className="text-xs font-medium uppercase tracking-wide text-ink-muted">
              Mobile Number
            </dt>
            <dd className="mt-1 font-mono font-medium text-ink-secondary">
              +91 {user.mobileNumber}
            </dd>
          </div>
        </dl>

        <div className="flex items-start gap-2.5 rounded-xl border border-border-subtle bg-surface px-4 py-3 text-xs text-ink-muted">
          <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-navy" aria-hidden="true" />
          <p>
            Profile field editing is reserved for a future account-update API. Your saved Indian delivery addresses below can be added, edited, and removed anytime.
          </p>
        </div>
      </section>

      {/* Existing Delivery Address CRUD Integration */}
      <AddressSection
        defaultRecipientName={user.fullName}
        defaultMobileNumber={user.mobileNumber}
      />
    </div>
  );
}
