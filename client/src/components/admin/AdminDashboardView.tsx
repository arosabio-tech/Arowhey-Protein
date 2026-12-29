"use client";

import { useEffect, useState } from "react";
import {
  CheckCircle2,
  Clock3,
  Mail,
  RefreshCw,
  ShieldCheck,
  UserCheck,
} from "lucide-react";
import {
  ADMIN_NAV_ITEMS,
  formatAdminRoleLabel,
} from "@/components/admin/adminNavigation";
import { Button } from "@/components/ui/Button";
import { LoadingState } from "@/components/ui/LoadingState";
import { sanitizeClientErrorMessage } from "@/lib/notifications";
import { fetchAdminDashboard } from "@/services/adminService";
import { useAuthStore } from "@/stores/authStore";
import type { AdminDashboardOverview } from "@/types/auth";

export function AdminDashboardView() {
  const sessionUser = useAuthStore((state) => state.user);
  const [overview, setOverview] = useState<AdminDashboardOverview | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [reloadNonce, setReloadNonce] = useState(0);

  useEffect(() => {
    let isMounted = true;

    fetchAdminDashboard()
      .then((data) => {
        if (!isMounted) return;
        setOverview(data);
        setLoadError(null);
      })
      .catch((error) => {
        if (!isMounted) return;
        setLoadError(
          sanitizeClientErrorMessage(
            error,
            "Unable to load the admin workspace overview right now.",
          ),
        );
      })
      .finally(() => {
        if (!isMounted) return;
        setIsLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, [reloadNonce]);

  const handleRetry = () => {
    setIsLoading(true);
    setLoadError(null);
    setReloadNonce((prev) => prev + 1);
  };

  if (isLoading) {
    return (
      <LoadingState
        variant="card"
        label="Loading AROWHEY++ admin workspace..."
      />
    );
  }

  if (loadError) {
    return (
      <div className="rounded-2xl border border-border-subtle bg-surface p-6 shadow-soft space-y-3">
        <h2 className="font-display text-xl font-semibold text-ink">
          Could not load admin dashboard
        </h2>
        <p className="text-sm text-ink-secondary">{loadError}</p>
        <Button
          type="button"
          variant="primary"
          size="sm"
          onClick={handleRetry}
        >
          <RefreshCw className="h-4 w-4" aria-hidden="true" />
          Retry
        </Button>
      </div>
    );
  }

  const admin = overview?.admin ?? sessionUser;
  const firstName = admin?.fullName.trim().split(/\s+/)[0] || "Administrator";
  const roleLabel = admin ? formatAdminRoleLabel(admin.role) : "Admin";
  const modules = overview?.modules ?? [];

  return (
    <div className="space-y-6" data-testid="admin-dashboard-view">
      {/* Welcome Banner */}
      <section className="rounded-2xl border border-navy/15 bg-navy p-6 text-inverse shadow-card sm:p-8">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="space-y-2.5 max-w-2xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-primary/35 bg-slate/55 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.18em] text-primary">
              <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
              {overview?.phase.title ?? "Admin Authentication & Protected Layout"}
            </div>
            <h2 className="font-display text-2xl font-semibold tracking-tight sm:text-3xl">
              Welcome back, {firstName}
            </h2>
            <p className="text-sm leading-relaxed text-light/85 sm:text-base">
              {overview?.phase.summary ??
                "You are signed in to the AROWHEY++ Administration Console for Arosa Biotech Private Limited."}
            </p>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:min-w-[320px]">
            <div className="rounded-xl border border-light/15 bg-slate/45 px-4 py-3">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-light/70">
                Active Role
              </p>
              <p className="mt-1 flex items-center gap-1.5 text-sm font-semibold text-inverse">
                <UserCheck className="h-4 w-4 text-primary" aria-hidden="true" />
                {roleLabel}
              </p>
            </div>
            <div className="rounded-xl border border-light/15 bg-slate/45 px-4 py-3">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-light/70">
                Session Status
              </p>
              <p className="mt-1 flex items-center gap-1.5 text-sm font-semibold text-inverse">
                <CheckCircle2 className="h-4 w-4 text-primary" aria-hidden="true" />
                Verified & Protected
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Authenticated Profile Summary */}
      <section className="rounded-2xl border border-border-subtle bg-surface p-6 shadow-soft">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-1">
            <h3 className="font-display text-lg font-semibold text-ink">
              Authenticated Administrator Profile
            </h3>
            <p className="text-xs text-ink-secondary">
              Verified directly against protected backend session middleware.
            </p>
          </div>
          <span className="inline-flex w-fit items-center gap-1.5 rounded-full border border-success-border/35 bg-success-bg px-3 py-1 text-xs font-semibold text-success">
            <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
            HTTP-Only Cookie Session
          </span>
        </div>

        <dl className="mt-5 grid grid-cols-1 gap-4 border-t border-border-subtle pt-5 sm:grid-cols-3">
          <div className="rounded-xl border border-border-subtle bg-light/45 px-4 py-3">
            <dt className="text-xs font-medium text-ink-muted">Full name</dt>
            <dd className="mt-1 text-sm font-semibold text-ink">
              {admin?.fullName ?? "—"}
            </dd>
          </div>
          <div className="rounded-xl border border-border-subtle bg-light/45 px-4 py-3">
            <dt className="text-xs font-medium text-ink-muted">Email address</dt>
            <dd className="mt-1 flex items-center gap-1.5 truncate text-sm font-semibold text-ink">
              <Mail className="h-3.5 w-3.5 shrink-0 text-navy" aria-hidden="true" />
              <span className="truncate">{admin?.email ?? "—"}</span>
            </dd>
          </div>
          <div className="rounded-xl border border-border-subtle bg-light/45 px-4 py-3">
            <dt className="text-xs font-medium text-ink-muted">Access level</dt>
            <dd className="mt-1 text-sm font-semibold text-ink">{roleLabel}</dd>
          </div>
        </dl>
      </section>

      {/* Module Directory (No Fake Metrics) */}
      <section className="space-y-4">
        <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h3 className="font-display text-xl font-semibold text-ink">
              Administration Modules
            </h3>
            <p className="text-sm text-ink-secondary">
              Operational capabilities scheduled across upcoming AROWHEY++ admin panel phases.
            </p>
          </div>
          <span className="text-xs font-medium text-ink-muted">
            Phase 1: Dashboard & Auth Active
          </span>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {ADMIN_NAV_ITEMS.map((navItem) => {
            const Icon = navItem.icon;
            const serverModule = modules.find((item) => item.id === navItem.id);
            const isActive = (serverModule?.status ?? navItem.status) === "active";

            return (
              <div
                key={navItem.id}
                className={`flex flex-col justify-between rounded-2xl border p-5 transition-colors ${
                  isActive
                    ? "border-primary/55 bg-light/70 shadow-soft"
                    : "border-border-subtle bg-surface"
                }`}
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <div
                      className={`flex h-10 w-10 items-center justify-center rounded-xl ${
                        isActive
                          ? "bg-navy text-primary"
                          : "bg-light text-navy"
                      }`}
                    >
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </div>
                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                        isActive
                          ? "bg-primary text-navy"
                          : "border border-border-subtle bg-light/60 text-ink-muted"
                      }`}
                    >
                      {!isActive && (
                        <Clock3 className="h-3 w-3" aria-hidden="true" />
                      )}
                      {serverModule?.phaseLabel ??
                        (isActive ? "Phase 1 (Active)" : "Upcoming Phase")}
                    </span>
                  </div>

                  <div>
                    <h4 className="font-display text-base font-semibold text-ink">
                      {serverModule?.label ?? navItem.label}
                    </h4>
                    <p className="mt-1 text-xs leading-relaxed text-ink-secondary">
                      {serverModule?.description ?? navItem.description}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
