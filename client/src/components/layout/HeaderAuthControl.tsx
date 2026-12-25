"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { LogOut, User } from "lucide-react";
import { useAuthSession } from "@/hooks/useAuth";
import {
  sanitizeClientErrorMessage,
  showErrorToast,
  showSuccessToast,
} from "@/lib/notifications";

export function HeaderAuthControl() {
  const router = useRouter();
  const pathname = usePathname();
  const { user, isInitialized, logout } = useAuthSession();
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const handleLogout = async () => {
    if (isLoggingOut) return;
    setIsLoggingOut(true);
    try {
      await logout();
      showSuccessToast("auth-logout", "Logged out successfully.");
      if (pathname.startsWith("/account") || pathname.startsWith("/checkout")) {
        router.replace(`/login?next=${encodeURIComponent(pathname)}`);
      } else {
        router.refresh();
      }
    } catch (error) {
      showErrorToast(
        "auth-logout",
        sanitizeClientErrorMessage(error, "Unable to log out right now."),
      );
    } finally {
      setIsLoggingOut(false);
    }
  };

  if (!isInitialized) {
    return (
      <Link
        href="/account"
        aria-label="Customer Account"
        data-testid="header-account-hydrating"
        className="hidden h-10 items-center justify-center gap-1.5 rounded-lg border border-border-subtle bg-surface px-3 text-sm font-medium text-ink transition-colors hover:bg-light lg:inline-flex"
      >
        <User className="h-4 w-4 text-ink" aria-hidden="true" />
        <span>Account</span>
      </Link>
    );
  }

  if (!user) {
    return (
      <Link
        href="/login?next=/account"
        data-testid="header-account-link"
        className="hidden h-10 items-center justify-center gap-1.5 rounded-lg border border-border-subtle bg-surface px-3 text-sm font-medium text-ink transition-colors hover:bg-light lg:inline-flex"
      >
        <User className="h-4 w-4 text-ink" aria-hidden="true" />
        <span>Account</span>
      </Link>
    );
  }

  const firstName = user.fullName.trim().split(/\s+/)[0] || "Account";

  return (
    <div
      className="hidden items-center gap-1.5 lg:flex"
      data-testid="header-auth-user"
    >
      <Link
        href="/account"
        data-testid="header-account-link"
        aria-label={`Account dashboard for ${user.fullName}`}
        className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-border-subtle bg-light px-3 text-sm font-medium text-ink transition-colors hover:border-border-strong"
      >
        <User className="h-4 w-4 text-navy" aria-hidden="true" />
        <span className="max-w-[96px] truncate">{firstName}</span>
      </Link>
      <button
        type="button"
        disabled={isLoggingOut}
        onClick={() => void handleLogout()}
        aria-label="Log out"
        title="Log out"
        data-testid="header-logout-button"
        className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-border-subtle bg-surface text-ink-secondary transition-colors hover:bg-light hover:text-ink disabled:opacity-50"
      >
        <LogOut className="h-4 w-4" aria-hidden="true" />
      </button>
    </div>
  );
}

export function MobileAuthLinks({ onNavigate }: { onNavigate: () => void }) {
  const router = useRouter();
  const pathname = usePathname();
  const { user, isInitialized, logout } = useAuthSession();
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  if (!isInitialized) {
    return (
      <Link
        href="/account"
        onClick={onNavigate}
        className="rounded-lg px-3 py-2.5 text-sm font-medium text-ink-secondary hover:bg-light hover:text-ink"
      >
        Account
      </Link>
    );
  }

  if (!user) {
    return (
      <Link
        href="/login?next=/account"
        onClick={onNavigate}
        data-testid="mobile-account-link"
        className="rounded-lg px-3 py-2.5 text-sm font-medium text-ink-secondary hover:bg-light hover:text-ink"
      >
        Account
      </Link>
    );
  }

  return (
    <div className="flex items-center justify-between rounded-lg bg-light px-3 py-2.5">
      <Link
        href="/account"
        onClick={onNavigate}
        data-testid="mobile-account-link"
        className="text-sm font-semibold text-ink"
      >
        Account ({user.fullName.split(/\s+/)[0]})
      </Link>
      <button
        type="button"
        disabled={isLoggingOut}
        onClick={() => {
          if (isLoggingOut) return;
          setIsLoggingOut(true);
          void logout()
            .then(() => {
              showSuccessToast("auth-logout", "Logged out successfully.");
              onNavigate();
              if (pathname.startsWith("/account") || pathname.startsWith("/checkout")) {
                router.replace(`/login?next=${encodeURIComponent(pathname)}`);
              } else {
                router.refresh();
              }
            })
            .catch((error) => {
              showErrorToast(
                "auth-logout",
                sanitizeClientErrorMessage(error, "Unable to log out right now."),
              );
            })
            .finally(() => {
              setIsLoggingOut(false);
            });
        }}
        className="text-xs font-semibold text-navy underline underline-offset-4 disabled:opacity-50"
      >
        Log out
      </button>
    </div>
  );
}
