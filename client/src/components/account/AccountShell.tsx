"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  LayoutDashboard,
  LifeBuoy,
  LogOut,
  Package,
  PencilLine,
  ShieldAlert,
  User,
} from "lucide-react";
import { Button, ButtonLink } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { LoadingState } from "@/components/ui/LoadingState";
import { useAuthSession } from "@/hooks/useAuth";
import {
  sanitizeClientErrorMessage,
  showErrorToast,
  showSuccessToast,
} from "@/lib/notifications";

const ACCOUNT_TABS = [
  {
    label: "Dashboard",
    href: "/account",
    icon: LayoutDashboard,
    matchExact: true,
  },
  {
    label: "Order History",
    href: "/account/orders",
    icon: Package,
    matchExact: false,
  },
  {
    label: "Account",
    href: "/account/profile",
    icon: User,
    matchExact: false,
  },
  {
    label: "Support",
    href: "/account/support",
    icon: LifeBuoy,
    matchExact: false,
  },
] as const;

export function getCustomerInitials(fullName: string): string {
  const parts = fullName.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "AR";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function AccountShell({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const { user, isInitialized, isLoadingSession, logout } = useAuthSession();
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  useEffect(() => {
    if (isInitialized && !isLoadingSession && !user) {
      const targetPath = pathname.startsWith("/account") ? pathname : "/account";
      router.replace(`/login?next=${encodeURIComponent(targetPath)}`);
    }
  }, [isInitialized, isLoadingSession, user, pathname, router]);

  const handleLogout = async () => {
    if (isLoggingOut) return;
    setIsLoggingOut(true);
    try {
      await logout();
      showSuccessToast("auth-logout", "Logged out successfully.");
      router.replace("/login?next=/account");
    } catch (error) {
      showErrorToast(
        "auth-logout",
        sanitizeClientErrorMessage(error, "Unable to log out right now."),
      );
    } finally {
      setIsLoggingOut(false);
    }
  };

  if (!isInitialized || isLoadingSession) {
    return (
      <Container className="py-16">
        <LoadingState
          variant="card"
          label="Verifying your customer account session..."
        />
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
        <div className="mx-auto max-w-lg space-y-4 rounded-2xl border border-border-strong bg-light p-8 text-center shadow-soft">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-navy text-inverse">
            <ShieldAlert className="h-5 w-5" aria-hidden="true" />
          </div>
          <h1 className="font-display text-2xl font-semibold text-ink">
            Customer Account Required
          </h1>
          <p className="text-sm leading-relaxed text-ink-secondary">
            The customer account dashboard is restricted to signed-in customer accounts.
          </p>
          <ButtonLink href="/shop" variant="primary" size="md">
            Return to Storefront
          </ButtonLink>
        </div>
      </Container>
    );
  }

  const firstName = user.fullName.trim().split(/\s+/)[0] || user.fullName;
  const initials = getCustomerInitials(user.fullName);

  return (
    <div className="bg-surface">
      {/* Full-Width Welcome Banner */}
      <section className="border-b border-border-subtle bg-light">
        <Container className="py-8 sm:py-10">
          <div className="rounded-2xl bg-navy px-6 py-7 text-inverse shadow-card sm:px-9 sm:py-9">
            <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-4 sm:gap-5">
                <div
                  aria-hidden="true"
                  className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-primary font-display text-xl font-bold text-navy sm:h-16 sm:w-16 sm:text-2xl"
                >
                  {initials}
                </div>
                <div className="space-y-1">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-primary">
                    AROWHEY++ Customer Portal
                  </p>
                  <h1 className="font-display text-2xl font-semibold tracking-tight text-inverse sm:text-3xl">
                    Welcome back, {firstName}!
                  </h1>
                  <p className="text-sm text-light/85">
                    Manage your account, view your orders and update your details.
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <ButtonLink
                  href="/account/profile"
                  variant="light"
                  size="sm"
                  className="gap-1.5"
                >
                  <PencilLine className="h-3.5 w-3.5" aria-hidden="true" />
                  Manage Account
                </ButtonLink>
                <Button
                  type="button"
                  variant="outlineInverse"
                  size="sm"
                  disabled={isLoggingOut}
                  onClick={() => void handleLogout()}
                  data-testid="account-logout-button"
                >
                  <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                  Log out
                </Button>
              </div>
            </div>
          </div>

          {/* Rounded Horizontal Account Tab Navigation */}
          <nav
            aria-label="Account sections"
            className="mt-6 flex items-center gap-2 overflow-x-auto pb-1"
          >
            {ACCOUNT_TABS.map((tab) => {
              const Icon = tab.icon;
              const isActive = tab.matchExact
                ? pathname === tab.href
                : pathname.startsWith(tab.href);

              return (
                <Link
                  key={tab.href}
                  href={tab.href}
                  aria-current={isActive ? "page" : undefined}
                  data-testid={`account-tab-${tab.label.toLowerCase().replace(/\s+/g, "-")}`}
                  className={`inline-flex shrink-0 items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy ${
                    isActive
                      ? "bg-navy text-inverse shadow-soft"
                      : "border border-border-subtle bg-surface text-ink-secondary hover:border-border-strong hover:text-ink"
                  }`}
                >
                  <Icon
                    className={`h-4 w-4 ${isActive ? "text-primary" : "text-ink-muted"}`}
                    aria-hidden="true"
                  />
                  <span>{tab.label}</span>
                </Link>
              );
            })}
          </nav>
        </Container>
      </section>

      {/* Active Tab Content */}
      <section className="py-10 sm:py-14">
        <Container>{children}</Container>
      </section>
    </div>
  );
}
