"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { ArrowRight, Eye, EyeOff, Loader2 } from "lucide-react";
import { AuthShell } from "@/components/auth/AuthShell";
import {
  FormFieldError,
  getAuthInputClassName,
} from "@/components/auth/FormFieldError";
import { OtpVerificationStep } from "@/components/auth/OtpVerificationStep";
import { PasswordChecklist } from "@/components/auth/PasswordChecklist";
import { Button } from "@/components/ui/Button";
import { useAuthSession } from "@/hooks/useAuth";
import { ApiClientError } from "@/lib/apiClient";
import {
  type RegisterFormValues,
  registerFormSchema,
  resolveSafeNextPath,
} from "@/lib/authValidation";
import {
  sanitizeClientErrorMessage,
  showErrorToast,
  showLoadingToast,
  showSuccessToast,
} from "@/lib/notifications";
import { createZodResolver } from "@/lib/zodForm";
import { resendRegistrationOtp } from "@/services/authService";
import type { RegistrationOtpChallengeResult } from "@/types/auth";

const REGISTER_TOAST_ID = "auth-register";

export function RegisterView() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextPath = resolveSafeNextPath(searchParams.get("next"), "/account");
  const {
    user,
    isInitialized,
    register: registerAccount,
    verifyRegistrationOtp,
  } = useAuthSession();

  const [showPassword, setShowPassword] = useState(false);
  const [pendingChallenge, setPendingChallenge] =
    useState<RegistrationOtpChallengeResult | null>(null);

  const {
    register,
    control,
    handleSubmit,
    setError,
    trigger,
    formState: { errors, isSubmitting },
  } = useForm<RegisterFormValues>({
    mode: "onSubmit",
    reValidateMode: "onChange",
    shouldFocusError: true,
    resolver: createZodResolver(registerFormSchema),
    defaultValues: {
      fullName: "",
      email: "",
      mobileNumber: "",
      password: "",
      confirmPassword: "",
    },
  });

  const watchedPassword = useWatch({
    control,
    name: "password",
    defaultValue: "",
  });
  const watchedConfirmPassword = useWatch({
    control,
    name: "confirmPassword",
    defaultValue: "",
  });

  useEffect(() => {
    if (isInitialized && user) {
      router.replace(nextPath);
    }
  }, [isInitialized, user, router, nextPath]);

  const onSubmit = async (values: RegisterFormValues) => {
    if (isSubmitting) return;

    showLoadingToast(REGISTER_TOAST_ID, "Sending verification code...");
    try {
      const challenge = await registerAccount(values);
      setPendingChallenge(challenge);
      showSuccessToast(
        REGISTER_TOAST_ID,
        `Verification code sent to ${challenge.email}.`,
      );
    } catch (error) {
      if (error instanceof ApiClientError && error.statusCode === 409) {
        setError("email", {
          type: "server",
          message: "Please sign in or use a different email address.",
        });
      }
      showErrorToast(
        REGISTER_TOAST_ID,
        sanitizeClientErrorMessage(
          error,
          "Unable to create account. Please try again.",
        ),
      );
    }
  };

  const handleVerifyRegistrationOtp = async (otp: string) => {
    if (!pendingChallenge) return;

    showLoadingToast(REGISTER_TOAST_ID, "Verifying your email code...");
    try {
      await verifyRegistrationOtp({
        email: pendingChallenge.email,
        otp,
      });
      showSuccessToast(
        REGISTER_TOAST_ID,
        "Account created and verified successfully.",
      );
      router.replace(nextPath);
    } catch (error) {
      showErrorToast(
        REGISTER_TOAST_ID,
        sanitizeClientErrorMessage(
          error,
          "Invalid or expired verification code. Please try again.",
        ),
      );
    }
  };

  const handleResendRegistrationOtp = async (): Promise<number> => {
    if (!pendingChallenge) return 60;

    showLoadingToast(REGISTER_TOAST_ID, "Sending a new verification code...");
    try {
      const result = await resendRegistrationOtp({
        email: pendingChallenge.email,
      });
      showSuccessToast(
        REGISTER_TOAST_ID,
        `A new verification code was sent to ${result.email}.`,
      );
      return result.resendCooldownSeconds;
    } catch (error) {
      showErrorToast(
        REGISTER_TOAST_ID,
        sanitizeClientErrorMessage(
          error,
          "Unable to resend verification code right now.",
        ),
      );
      throw error;
    }
  };

  const loginHref =
    nextPath !== "/" ? `/login?next=${encodeURIComponent(nextPath)}` : "/login";

  return (
    <AuthShell
      eyebrow={pendingChallenge ? "Email Verification" : "Customer Registration"}
      title={pendingChallenge ? "Verify your email" : "Create your account"}
      description={
        pendingChallenge
          ? "Enter the 6-digit verification code sent to your email address to activate your AROWHEY++ account."
          : "Register with your email and mobile number to save Indian delivery addresses and check out securely."
      }
    >
      {pendingChallenge ? (
        <OtpVerificationStep
          email={pendingChallenge.email}
          expiryMinutes={pendingChallenge.expiresInMinutes}
          resendCooldownSeconds={pendingChallenge.resendCooldownSeconds}
          heading="Verify your email"
          description={`We sent a 6-digit verification code to ${pendingChallenge.email}. Enter it below to verify your email and finish creating your account.`}
          changeEmailLabel="Change email"
          onVerifyOtp={handleVerifyRegistrationOtp}
          onResendOtp={handleResendRegistrationOtp}
          onChangeEmail={() => setPendingChallenge(null)}
        />
      ) : (
        <form
          onSubmit={handleSubmit(onSubmit)}
          className="space-y-4"
          noValidate
          data-testid="register-form"
        >
          <div>
            <label
              htmlFor="register-fullName"
              className="mb-1.5 block text-sm font-medium text-ink"
            >
              Full name
            </label>
            <input
              id="register-fullName"
              type="text"
              autoComplete="name"
              placeholder="Your full name"
              {...register("fullName")}
              aria-invalid={errors.fullName ? "true" : "false"}
              aria-describedby={errors.fullName ? "register-fullName-error" : undefined}
              className={getAuthInputClassName(Boolean(errors.fullName))}
            />
            <FormFieldError
              id="register-fullName-error"
              message={errors.fullName?.message}
            />
          </div>

          <div>
            <label
              htmlFor="register-email"
              className="mb-1.5 block text-sm font-medium text-ink"
            >
              Email address
            </label>
            <input
              id="register-email"
              type="email"
              autoComplete="email"
              placeholder="you@example.com"
              {...register("email")}
              aria-invalid={errors.email ? "true" : "false"}
              aria-describedby={errors.email ? "register-email-error" : undefined}
              className={getAuthInputClassName(Boolean(errors.email))}
            />
            <FormFieldError
              id="register-email-error"
              message={errors.email?.message}
            />
          </div>

          <div>
            <label
              htmlFor="register-mobileNumber"
              className="mb-1.5 block text-sm font-medium text-ink"
            >
              Mobile number (India)
            </label>
            <div className="flex">
              <span
                className={`inline-flex h-11 items-center rounded-l-lg px-3 font-mono text-xs font-semibold text-ink-secondary ${
                  errors.mobileNumber
                    ? "border-2 border-r-0 border-error-border bg-error-bg/75"
                    : "border border-r-0 border-border-subtle bg-light"
                }`}
              >
                +91
              </span>
              <input
                id="register-mobileNumber"
                type="tel"
                inputMode="numeric"
                maxLength={10}
                autoComplete="tel-national"
                placeholder="10-digit mobile number"
                {...register("mobileNumber")}
                aria-invalid={errors.mobileNumber ? "true" : "false"}
                aria-describedby={
                  errors.mobileNumber ? "register-mobileNumber-error" : undefined
                }
                className={getAuthInputClassName(
                  Boolean(errors.mobileNumber),
                  "rounded-l-none font-mono placeholder:font-sans",
                )}
              />
            </div>
            <FormFieldError
              id="register-mobileNumber-error"
              message={errors.mobileNumber?.message}
            />
          </div>

          <div>
            <label
              htmlFor="register-password"
              className="mb-1.5 block text-sm font-medium text-ink"
            >
              Password
            </label>
            <div className="relative">
              <input
                id="register-password"
                type={showPassword ? "text" : "password"}
                autoComplete="new-password"
                placeholder="Min 8 chars, upper, lower & number"
                {...register("password", {
                  onChange: () => {
                    if (errors.confirmPassword) {
                      void trigger("confirmPassword");
                    }
                  },
                })}
                aria-invalid={errors.password ? "true" : "false"}
                aria-describedby={
                  errors.password
                    ? "register-password-error register-password-rules"
                    : "register-password-rules"
                }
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
              id="register-password-error"
              message={errors.password?.message}
            />
            <PasswordChecklist
              id="register-password-rules"
              password={watchedPassword}
              confirmPassword={watchedConfirmPassword}
              showMismatchHint={watchedConfirmPassword.length > 0}
              showUnmetAsError={Boolean(errors.password)}
            />
          </div>

          <div>
            <label
              htmlFor="register-confirmPassword"
              className="mb-1.5 block text-sm font-medium text-ink"
            >
              Confirm password
            </label>
            <input
              id="register-confirmPassword"
              type={showPassword ? "text" : "password"}
              autoComplete="new-password"
              placeholder="Re-enter your password"
              {...register("confirmPassword")}
              aria-invalid={errors.confirmPassword ? "true" : "false"}
              aria-describedby={
                errors.confirmPassword ? "register-confirmPassword-error" : undefined
              }
              className={getAuthInputClassName(Boolean(errors.confirmPassword))}
            />
            <FormFieldError
              id="register-confirmPassword-error"
              message={errors.confirmPassword?.message}
            />
          </div>

          <Button
            type="submit"
            variant="primary"
            size="md"
            disabled={isSubmitting}
            className="mt-2 w-full"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                Sending verification code...
              </>
            ) : (
              <>
                Create Account
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </>
            )}
          </Button>

          <p className="text-center text-sm text-ink-secondary">
            Already have an account?{" "}
            <Link
              href={loginHref}
              className="font-semibold text-ink underline underline-offset-4 hover:text-navy"
            >
              Sign in
            </Link>
          </p>
        </form>
      )}
    </AuthShell>
  );
}
