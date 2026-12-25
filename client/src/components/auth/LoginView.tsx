"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { ArrowRight, Eye, EyeOff, Loader2 } from "lucide-react";
import { AuthShell } from "@/components/auth/AuthShell";
import {
  FormFieldError,
  getAuthInputClassName,
} from "@/components/auth/FormFieldError";
import { Button } from "@/components/ui/Button";
import { useAuthSession } from "@/hooks/useAuth";
import {
  type LoginFormValues,
  loginFormSchema,
  resolveSafeNextPath,
} from "@/lib/authValidation";
import {
  sanitizeClientErrorMessage,
  showErrorToast,
  showLoadingToast,
  showSuccessToast,
} from "@/lib/notifications";
import { createZodResolver } from "@/lib/zodForm";

const LOGIN_TOAST_ID = "auth-login";

export function LoginView() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextPath = resolveSafeNextPath(searchParams.get("next"), "/account");
  const { user, isInitialized, login } = useAuthSession();

  const [showPassword, setShowPassword] = useState(false);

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
    if (isInitialized && user) {
      router.replace(nextPath);
    }
  }, [isInitialized, user, router, nextPath]);

  const onSubmit = async (values: LoginFormValues) => {
    if (isSubmitting) return;

    showLoadingToast(LOGIN_TOAST_ID, "Signing you in...");
    try {
      await login(values);
      showSuccessToast(LOGIN_TOAST_ID, "Login successful.");
      router.replace(nextPath);
    } catch (error) {
      showErrorToast(
        LOGIN_TOAST_ID,
        sanitizeClientErrorMessage(error, "Invalid email or password."),
      );
    }
  };

  const registerHref =
    nextPath !== "/"
      ? `/register?next=${encodeURIComponent(nextPath)}`
      : "/register";

  return (
    <AuthShell
      eyebrow="Customer Sign In"
      title="Log in to your account"
      description="Sign in to access saved delivery addresses and proceed securely to checkout."
    >
      <form
        onSubmit={handleSubmit(onSubmit)}
        className="space-y-5"
        noValidate
        data-testid="login-form"
      >
        <div>
          <label
            htmlFor="login-email"
            className="mb-1.5 block text-sm font-medium text-ink"
          >
            Email address
          </label>
          <input
            id="login-email"
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            {...register("email")}
            aria-invalid={errors.email ? "true" : "false"}
            aria-describedby={errors.email ? "login-email-error" : undefined}
            className={getAuthInputClassName(Boolean(errors.email))}
          />
          <FormFieldError id="login-email-error" message={errors.email?.message} />
        </div>

        <div>
          <div className="mb-1.5 flex items-center justify-between gap-2">
            <label
              htmlFor="login-password"
              className="block text-sm font-medium text-ink"
            >
              Password
            </label>
            <Link
              href="/forgot-password"
              className="text-xs font-medium text-ink-secondary underline-offset-4 hover:text-ink hover:underline"
            >
              Forgot password?
            </Link>
          </div>
          <div className="relative">
            <input
              id="login-password"
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              placeholder="Enter your password"
              {...register("password")}
              aria-invalid={errors.password ? "true" : "false"}
              aria-describedby={errors.password ? "login-password-error" : undefined}
              className={getAuthInputClassName(Boolean(errors.password), "pr-11")}
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? "Hide password" : "Show password"}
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
            id="login-password-error"
            message={errors.password?.message}
          />
        </div>

        <Button
          type="submit"
          variant="primary"
          size="md"
          disabled={isSubmitting}
          className="w-full"
        >
          {isSubmitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              Signing in...
            </>
          ) : (
            <>
              Sign In
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </>
          )}
        </Button>

        <p className="text-center text-sm text-ink-secondary">
          New to AROWHEY++?{" "}
          <Link
            href={registerHref}
            className="font-semibold text-ink underline underline-offset-4 hover:text-navy"
          >
            Create an account
          </Link>
        </p>
      </form>
    </AuthShell>
  );
}
