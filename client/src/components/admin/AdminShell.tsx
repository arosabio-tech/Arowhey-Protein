"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  ChevronRight,
  ExternalLink,
  LogOut,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  RefreshCw,
  ShieldAlert,
  ShieldCheck,
  X,
} from "lucide-react";
import {
  ADMIN_NAV_ITEMS,
  formatAdminRoleLabel,
  getAdminInitials,
} from "@/components/admin/adminNavigation";
import { Button, ButtonLink } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { LoadingState } from "@/components/ui/LoadingState";
import { useAdminAuthSession } from "@/hooks/useAuth";
import { isAdminPanelRole, resolveSafeAdminNextPath } from "@/lib/authValidation";
import {
  sanitizeClientErrorMessage,
  showErrorToast,
  showSuccessToast,
} from "@/lib/notifications";
import { useAuthStore } from "@/stores/authStore";

function resolvePageMetadata(pathname: string): {
  title: string;
  breadcrumb: string;
} {
  const matched = ADMIN_NAV_ITEMS.find(
    (item) => item.href !== null && pathname === item.href,
  );
  return {
    title: matched?.label ?? "Dashboard",
    breadcrumb: matched?.label ?? "Dashboard",
  };
}

export function AdminShell({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const {
    user,
    adminSessionStatus,
    isLoadingAdminSession,
    adminSessionError,
    refreshAdminSession,
    logoutAdmin,
  } = useAdminAuthSession();
  const logoutCustomer = useAuthStore((state) => state.logout);

  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  useEffect(() => {
    if (adminSessionStatus === "unauthenticated" && !isLoadingAdminSession) {
      const safeTarget = resolveSafeAdminNextPath(pathname, "/admin");
      router.replace(`/admin/login?next=${encodeURIComponent(safeTarget)}`);
    }
  }, [adminSessionStatus, isLoadingAdminSession, pathname, router]);

  useEffect(() => {
    if (!mobileDrawerOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMobileDrawerOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [mobileDrawerOpen]);

  const handleAdminLogout = async () => {
    if (isLoggingOut) return;
    setIsLoggingOut(true);
    try {
      await logoutAdmin();
      showSuccessToast("admin-logout", "Logged out of admin panel.");
      router.replace("/admin/login");
    } catch (error) {
      showErrorToast(
        "admin-logout",
        sanitizeClientErrorMessage(error, "Unable to log out right now."),
      );
    } finally {
      setIsLoggingOut(false);
    }
  };

  const handleSwitchAccountFromCustomer = async () => {
    if (isLoggingOut) return;
    setIsLoggingOut(true);
    try {
      await logoutCustomer();
      showSuccessToast("admin-switch", "Customer session signed out.");
      router.replace("/admin/login");
    } catch (error) {
      showErrorToast(
        "admin-switch",
        sanitizeClientErrorMessage(error, "Unable to sign out right now."),
      );
    } finally {
      setIsLoggingOut(false);
    }
  };

  if (
    adminSessionStatus === "unknown" ||
    (isLoadingAdminSession && adminSessionStatus !== "authorized")
  ) {
    return (
      <div className="min-h-screen bg-light/55 flex items-center justify-center p-4">
        <Container className="max-w-lg">
          <LoadingState
            variant="card"
            label="Verifying administrative session..."
          />
        </Container>
      </div>
    );
  }

  if (adminSessionStatus === "unauthenticated") {
    return (
      <div className="min-h-screen bg-light/55 flex items-center justify-center p-4">
        <Container className="max-w-lg">
          <LoadingState
            variant="card"
            label="Redirecting to admin sign in..."
          />
        </Container>
      </div>
    );
  }

  if (adminSessionStatus === "error") {
    return (
      <div className="min-h-screen bg-light/55 flex items-center justify-center p-4">
        <div className="w-full max-w-md rounded-2xl border border-border-subtle bg-surface p-8 text-center shadow-soft space-y-4">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-error-bg text-error">
            <ShieldAlert className="h-5 w-5" aria-hidden="true" />
          </div>
          <h1 className="font-display text-2xl font-semibold text-ink">
            Unable to verify admin access
          </h1>
          <p className="text-sm text-ink-secondary">
            {adminSessionError ??
              "Could not reach the authentication service. Please check your connection and try again."}
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
            <Button
              type="button"
              variant="primary"
              size="md"
              onClick={() => void refreshAdminSession()}
            >
              <RefreshCw className="h-4 w-4" aria-hidden="true" />
              Retry Verification
            </Button>
            <ButtonLink href="/" variant="outline" size="md">
              Return to Storefront
            </ButtonLink>
          </div>
        </div>
      </div>
    );
  }

  if (
    adminSessionStatus === "forbidden" ||
    !user ||
    !isAdminPanelRole(user.role)
  ) {
    return (
      <div
        className="min-h-screen bg-light/55 flex items-center justify-center p-4"
        data-testid="admin-access-denied"
      >
        <div className="w-full max-w-lg rounded-2xl border border-border-strong bg-surface p-8 text-center shadow-card space-y-4">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-navy text-inverse">
            <ShieldAlert className="h-5 w-5 text-primary" aria-hidden="true" />
          </div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-ink-muted">
            403 · Access Denied
          </p>
          <h1 className="font-display text-2xl font-semibold text-ink">
            Administrator Permission Required
          </h1>
          <p className="text-sm leading-relaxed text-ink-secondary">
            {user?.email
              ? `Your account (${user.email}) has a Customer role and is not authorised to access the AROWHEY++ Admin Panel.`
              : "Customer accounts are not authorised to access the AROWHEY++ Admin Panel."}
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <ButtonLink href="/account" variant="primary" size="md">
              Go to Customer Account
            </ButtonLink>
            <ButtonLink href="/" variant="outline" size="md">
              Return to Storefront
            </ButtonLink>
            <Button
              type="button"
              variant="ghost"
              size="md"
              disabled={isLoggingOut}
              onClick={() => void handleSwitchAccountFromCustomer()}
            >
              <LogOut className="h-4 w-4" aria-hidden="true" />
              {isLoggingOut ? "Signing out..." : "Sign Out & Switch Account"}
            </Button>
          </div>
        </div>
      </div>
    );
  }

  const pageMeta = resolvePageMetadata(pathname);
  const initials = getAdminInitials(user.fullName);
  const roleLabel = formatAdminRoleLabel(user.role);

  const renderSidebarNav = (collapsed: boolean, onNavigate?: () => void) => (
    <nav aria-label="Admin sidebar navigation" className="flex-1 space-y-1 px-3 py-4">
      {ADMIN_NAV_ITEMS.map((item) => {
        const Icon = item.icon;
        const isActive = item.href !== null && pathname === item.href;

        if (item.href && item.status === "active") {
          return (
            <Link
              key={item.id}
              href={item.href}
              onClick={onNavigate}
              aria-current={isActive ? "page" : undefined}
              title={collapsed ? item.label : undefined}
              className={`group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition-colors ${
                isActive
                  ? "bg-primary text-navy shadow-soft"
                  : "text-light/85 hover:bg-slate/60 hover:text-inverse"
              } ${collapsed ? "justify-center px-2" : ""}`}
            >
              <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
              {!collapsed && <span className="truncate">{item.label}</span>}
            </Link>
          );
        }

        return (
          <div
            key={item.id}
            role="link"
            aria-disabled="true"
            title={`${item.label} — Coming in a subsequent phase`}
            className={`flex cursor-not-allowed items-center justify-between gap-2 rounded-xl px-3 py-2.5 text-sm font-medium text-light/55 select-none ${
              collapsed ? "justify-center px-2" : ""
            }`}
          >
            <span className="flex min-w-0 items-center gap-3">
              <Icon className="h-4 w-4 shrink-0 text-light/45" aria-hidden="true" />
              {!collapsed && <span className="truncate">{item.label}</span>}
            </span>
            {!collapsed && (
              <span className="shrink-0 rounded-full border border-light/15 bg-slate/45 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-light/70">
                {item.phaseBadge}
              </span>
            )}
          </div>
        );
      })}
    </nav>
  );

  return (
    <div className="min-h-screen flex bg-light/45 text-ink" data-testid="admin-shell">
      {/* Persistent / Collapsible Sidebar (Desktop & Tablet) */}
      <aside
        aria-label="Admin workspace sidebar"
        className={`hidden md:flex md:flex-col md:shrink-0 bg-navy text-inverse border-r border-slate/40 transition-all duration-200 ${
          sidebarCollapsed ? "md:w-20" : "md:w-64"
        }`}
      >
        <div
          className={`flex h-16 items-center border-b border-light/10 px-4 ${
            sidebarCollapsed ? "justify-center" : "justify-between"
          }`}
        >
          <Link
            href="/admin"
            className="flex flex-col leading-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-sm"
          >
            <span className="text-lg font-black tracking-[-0.03em] text-inverse">
              {sidebarCollapsed ? "A++" : "AROWHEY++"}
            </span>
            {!sidebarCollapsed && (
              <span className="mt-0.5 text-[9.5px] font-semibold uppercase tracking-[0.22em] text-primary">
                Admin Panel
              </span>
            )}
          </Link>
        </div>

        {renderSidebarNav(sidebarCollapsed)}

        <div className="border-t border-light/10 p-3">
          {!sidebarCollapsed ? (
            <div className="rounded-xl bg-slate/45 px-3 py-2.5 text-xs text-light/85 space-y-1">
              <div className="flex items-center gap-1.5 font-semibold text-inverse">
                <ShieldCheck className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
                <span>Phase 1 Foundation</span>
              </div>
              <p className="text-[11px] leading-relaxed text-light/70">
                Additional store modules unlock in upcoming phases.
              </p>
            </div>
          ) : (
            <div
              className="flex justify-center py-1"
              title="Phase 1 Admin Foundation"
            >
              <ShieldCheck className="h-4 w-4 text-primary" aria-hidden="true" />
            </div>
          )}
        </div>
      </aside>

      {/* Mobile Navigation Drawer */}
      {mobileDrawerOpen && (
        <div
          className="fixed inset-0 z-50 flex md:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Admin mobile navigation drawer"
        >
          <button
            type="button"
            aria-label="Close navigation drawer"
            onClick={() => setMobileDrawerOpen(false)}
            className="fixed inset-0 bg-navy/60 backdrop-blur-[1px]"
          />
          <aside className="relative z-10 flex w-72 max-w-[85vw] flex-col bg-navy text-inverse shadow-card">
            <div className="flex h-16 items-center justify-between border-b border-light/10 px-4">
              <Link
                href="/admin"
                onClick={() => setMobileDrawerOpen(false)}
                className="flex flex-col leading-none"
              >
                <span className="text-lg font-black tracking-[-0.03em] text-inverse">
                  AROWHEY++
                </span>
                <span className="mt-0.5 text-[9.5px] font-semibold uppercase tracking-[0.22em] text-primary">
                  Admin Panel
                </span>
              </Link>
              <button
                type="button"
                onClick={() => setMobileDrawerOpen(false)}
                aria-label="Close admin menu"
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-light/15 text-light hover:bg-slate/60"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            {renderSidebarNav(false, () => setMobileDrawerOpen(false))}

            <div className="border-t border-light/10 p-4 space-y-2">
              <Link
                href="/"
                onClick={() => setMobileDrawerOpen(false)}
                className="flex items-center justify-between rounded-lg border border-light/15 px-3 py-2 text-xs font-medium text-light hover:bg-slate/50"
              >
                <span>View Public Storefront</span>
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 border-b border-border-subtle bg-surface/95 backdrop-blur">
          <div className="flex h-16 items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
            <div className="flex min-w-0 items-center gap-3">
              {/* Mobile drawer button */}
              <button
                type="button"
                onClick={() => setMobileDrawerOpen(true)}
                aria-label="Open admin navigation"
                aria-expanded={mobileDrawerOpen}
                data-testid="admin-mobile-menu-button"
                className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-border-subtle bg-surface text-ink hover:bg-light md:hidden"
              >
                <Menu className="h-4 w-4" aria-hidden="true" />
              </button>

              {/* Desktop / Tablet sidebar collapse toggle */}
              <button
                type="button"
                onClick={() => setSidebarCollapsed((prev) => !prev)}
                aria-label={
                  sidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"
                }
                aria-pressed={sidebarCollapsed}
                data-testid="admin-sidebar-toggle"
                className="hidden h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-border-subtle bg-surface text-ink hover:bg-light md:inline-flex"
              >
                {sidebarCollapsed ? (
                  <PanelLeftOpen className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <PanelLeftClose className="h-4 w-4" aria-hidden="true" />
                )}
              </button>

              <div className="min-w-0">
                <nav
                  aria-label="Breadcrumb"
                  className="flex items-center gap-1 text-[11px] font-medium text-ink-muted"
                >
                  <span>Admin</span>
                  <ChevronRight className="h-3 w-3 shrink-0" aria-hidden="true" />
                  <span className="truncate text-ink">{pageMeta.breadcrumb}</span>
                </nav>
                <h1 className="truncate font-display text-lg font-semibold leading-tight text-ink sm:text-xl">
                  {pageMeta.title}
                </h1>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-2 sm:gap-3">
              <Link
                href="/"
                className="hidden h-9 items-center gap-1.5 rounded-lg border border-border-subtle bg-surface px-3 text-xs font-medium text-ink-secondary hover:bg-light hover:text-ink lg:inline-flex"
              >
                <span>Storefront</span>
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>

              <div
                className="flex items-center gap-2.5 rounded-xl border border-border-subtle bg-light/65 px-2.5 py-1.5"
                data-testid="admin-header-profile"
              >
                <div
                  aria-hidden="true"
                  className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-navy text-[11px] font-bold text-inverse"
                >
                  {initials}
                </div>
                <div className="hidden text-left leading-tight sm:block">
                  <p className="max-w-[130px] truncate text-xs font-semibold text-ink">
                    {user.fullName}
                  </p>
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-ink-secondary">
                    {roleLabel}
                  </p>
                </div>
              </div>

              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={isLoggingOut}
                onClick={() => void handleAdminLogout()}
                data-testid="admin-logout-button"
              >
                <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                <span className="hidden sm:inline">
                  {isLoggingOut ? "Signing out..." : "Log out"}
                </span>
              </Button>
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
