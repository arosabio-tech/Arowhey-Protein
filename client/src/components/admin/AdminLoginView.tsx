"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import {
  AlertCircle,
  ArrowRight,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  LogOut,
  ShieldCheck,
} from "lucide-react";
import {
  FormFieldError,
  getAuthInputClassName,
} from "@/components/auth/FormFieldError";
import { Button } from "@/components/ui/Button";
import { useAdminAuthSession } from "@/hooks/useAuth";
import { ApiClientError } from "@/lib/apiClient";
import {
  type LoginFormValues,
  isAdminPanelRole,
  loginFormSchema,
  resolveSafeAdminNextPath,
} from "@/lib/authValidation";
import {
  sanitizeClientErrorMessage,
  showErrorToast,
  showLoadingToast,
  showSuccessToast,
} from "@/lib/notifications";
import { createZodResolver } from "@/lib/zodForm";
import { useAuthStore } from "@/stores/authStore";

const ADMIN_LOGIN_TOAST_ID = "admin-auth-login";

export function AdminLoginView() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextPath = resolveSafeAdminNextPath(searchParams.get("next"), "/admin");

  const { user, adminSessionStatus, isLoadingAdminSession, loginAdmin } =
    useAdminAuthSession();
  const logoutCustomerSession = useAuthStore((state) => state.logout);

  const [showPassword, setShowPassword] = useState(false);
  const [authBannerError, setAuthBannerError] = useState<string | null>(null);
  const [isSwitchingAccount, setIsSwitchingAccount] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    mode: "onSubmit",
    reValidateMode: "onChange",
    shouldFocusError: true,
    resolver: createZodResolver(loginFormSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  useEffect(() => {
    if (
      adminSessionStatus === "authorized" &&
      user &&
      isAdminPanelRole(user.role)
    ) {
      router.replace(nextPath);
    }
  }, [adminSessionStatus, user, router, nextPath]);

  const onSubmit = async (values: LoginFormValues) => {
    if (isSubmitting) return;

    setAuthBannerError(null);
    showLoadingToast(ADMIN_LOGIN_TOAST_ID, "Signing in to admin panel...");
    try {
      await loginAdmin(values);
      showSuccessToast(ADMIN_LOGIN_TOAST_ID, "Signed in to AROWHEY++ Admin.");
      router.replace(nextPath);
    } catch (error) {
      const message =
        error instanceof ApiClientError && error.statusCode === 403
          ? error.message
          : sanitizeClientErrorMessage(
              error,
              "Invalid email address or password.",
            );
      setAuthBannerError(message);
      showErrorToast(ADMIN_LOGIN_TOAST_ID, message);
    }
  };

  const handleSignOutCustomer = async () => {
    if (isSwitchingAccount) return;
    setIsSwitchingAccount(true);
    try {
      await logoutCustomerSession();
      setAuthBannerError(null);
      showSuccessToast(ADMIN_LOGIN_TOAST_ID, "Customer session signed out.");
    } catch (error) {
      showErrorToast(
        ADMIN_LOGIN_TOAST_ID,
        sanitizeClientErrorMessage(error, "Unable to sign out right now."),
      );
    } finally {
      setIsSwitchingAccount(false);
    }
  };

  const signedInAsCustomer =
    adminSessionStatus === "forbidden" ||
    Boolean(user && !isAdminPanelRole(user.role));

  return (
    <div className="min-h-screen flex flex-col bg-light/65">
      <header className="border-b border-border-subtle bg-navy text-inverse">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <Link
            href="/"
            className="flex flex-col leading-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-sm"
          >
            <span className="text-lg font-black tracking-[-0.03em] text-inverse">
              AROWHEY++
            </span>
            <span className="mt-0.5 text-[9px] font-semibold uppercase tracking-[0.22em] text-primary">
              Admin Console
            </span>
          </Link>
          <Link
            href="/"
            className="text-xs font-medium text-light/85 underline-offset-4 hover:text-inverse hover:underline"
          >
            Back to storefront
          </Link>
        </div>
      </header>

      <main className="flex flex-1 items-center justify-center px-4 py-12 sm:px-6">
        <div className="w-full max-w-md space-y-6">
          <div className="text-center space-y-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-navy/15 bg-surface px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.18em] text-navy shadow-soft">
              <Lock className="h-3 w-3 text-primary" aria-hidden="true" />
              Restricted Access
            </span>
            <h1 className="font-display text-3xl font-semibold tracking-tight text-ink">
              Admin Sign In
            </h1>
            <p className="text-sm text-ink-secondary">
              Sign in with an authorised AROWHEY++ administrator or staff account.
            </p>
          </div>

          <div className="rounded-2xl border border-border-subtle bg-surface p-6 shadow-card sm:p-8 space-y-5">
            {signedInAsCustomer && (
              <div
                role="alert"
                data-testid="admin-login-customer-notice"
                className="rounded-xl border border-error-border/35 bg-error-bg/70 p-4 text-xs text-ink space-y-2.5"
              >
                <div className="flex items-start gap-2">
                  <AlertCircle
                    className="mt-0.5 h-4 w-4 shrink-0 text-error"
                    aria-hidden="true"
                  />
                  <div className="space-y-1">
                    <p className="font-semibold text-error">
                      Customer account active
                    </p>
                    <p className="leading-relaxed text-ink-secondary">
                      {user?.email
                        ? `You are currently signed in as ${user.email} (Customer).`
                        : "You are currently signed in with a customer account."}{" "}
                      Customer accounts cannot access the admin panel.
                    </p>
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-2 pt-0.5">
                  <button
                    type="button"
                    disabled={isSwitchingAccount}
                    onClick={() => void handleSignOutCustomer()}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-border-strong bg-surface px-3 py-1.5 text-xs font-semibold text-ink hover:bg-light disabled:opacity-50"
                  >
                    <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                    {isSwitchingAccount
                      ? "Signing out..."
                      : "Sign out customer session"}
                  </button>
                  <Link
                    href="/account"
                    className="text-xs font-medium text-ink-secondary underline underline-offset-4 hover:text-ink"
                  >
                    Go to Customer Account
                  </Link>
                </div>
              </div>
            )}

            {authBannerError && (
              <div
                role="alert"
                data-testid="admin-login-error-banner"
                className="flex items-start gap-2 rounded-xl border border-error-border/40 bg-error-bg p-3.5 text-xs font-medium text-error"
              >
                <AlertCircle
                  className="mt-0.5 h-4 w-4 shrink-0 text-error"
                  aria-hidden="true"
                />
                <span>{authBannerError}</span>
              </div>
            )}

            <form
              onSubmit={handleSubmit(onSubmit)}
              className="space-y-4"
              noValidate
              data-testid="admin-login-form"
            >
              <div>
                <label
                  htmlFor="admin-login-email"
                  className="mb-1.5 block text-sm font-medium text-ink"
                >
                  Admin email address
                </label>
                <input
                  id="admin-login-email"
                  type="email"
                  autoComplete="email"
                  placeholder="admin@arosabiotech.com"
                  {...register("email", {
                    onChange: () => {
                      if (authBannerError) setAuthBannerError(null);
                    },
                  })}
                  aria-invalid={errors.email ? "true" : "false"}
                  aria-describedby={
                    errors.email ? "admin-login-email-error" : undefined
                  }
                  className={getAuthInputClassName(Boolean(errors.email))}
                />
                <FormFieldError
                  id="admin-login-email-error"
                  message={errors.email?.message}
                />
              </div>

              <div>
                <label
                  htmlFor="admin-login-password"
                  className="mb-1.5 block text-sm font-medium text-ink"
                >
                  Password
                </label>
                <div className="relative">
                  <input
                    id="admin-login-password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="current-password"
                    placeholder="Enter your password"
                    {...register("password", {
                      onChange: () => {
                        if (authBannerError) setAuthBannerError(null);
                      },
                    })}
                    aria-invalid={errors.password ? "true" : "false"}
                    aria-describedby={
                      errors.password ? "admin-login-password-error" : undefined
                    }
                    className={getAuthInputClassName(
                      Boolean(errors.password),
                      "pr-11",
                    )}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    data-testid="admin-password-toggle"
                    className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-1.5 text-ink-muted hover:text-ink"
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" aria-hidden="true" />
                    ) : (
                      <Eye className="h-4 w-4" aria-hidden="true" />
                    )}
                  </button>
                </div>
                <FormFieldError
                  id="admin-login-password-error"
                  message={errors.password?.message}
                />
              </div>

              <Button
                type="submit"
                variant="primary"
                size="md"
                disabled={isSubmitting || isLoadingAdminSession}
                className="w-full"
                data-testid="admin-login-submit"
              >
                {isSubmitting ? (
                  <>
                    <Loader2
                      className="h-4 w-4 animate-spin"
                      aria-hidden="true"
                    />
                    Signing in...
                  </>
                ) : (
                  <>
                    Sign In to Admin Panel
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </>
                )}
              </Button>
            </form>

            <div className="flex items-center justify-between border-t border-border-subtle pt-4 text-xs text-ink-muted">
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck
                  className="h-3.5 w-3.5 text-navy"
                  aria-hidden="true"
                />
                Protected HTTP-only session
              </span>
              <Link
                href="/login"
                className="font-medium text-ink underline-offset-4 hover:underline"
              >
                Customer Sign In
              </Link>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
