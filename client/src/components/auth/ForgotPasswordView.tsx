"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { CheckCircle2, Eye, EyeOff, Loader2, Mail } from "lucide-react";
import { AuthShell } from "@/components/auth/AuthShell";
import {
  FormFieldError,
  getAuthInputClassName,
} from "@/components/auth/FormFieldError";
import { OtpVerificationStep } from "@/components/auth/OtpVerificationStep";
import { PasswordChecklist } from "@/components/auth/PasswordChecklist";
import { Button, ButtonLink } from "@/components/ui/Button";
import {
  type ForgotPasswordFormValues,
  type ResetPasswordFormValues,
  forgotPasswordFormSchema,
  resetPasswordFormSchema,
} from "@/lib/authValidation";
import {
  sanitizeClientErrorMessage,
  showErrorToast,
  showLoadingToast,
  showSuccessToast,
} from "@/lib/notifications";
import { createZodResolver } from "@/lib/zodForm";
import {
  requestForgotPassword,
  submitResetPassword,
  verifyResetOtp,
} from "@/services/authService";

const FORGOT_TOAST_ID = "auth-forgot-password";

type RecoveryStep = "email" | "otp" | "reset" | "completed";

export function ForgotPasswordView() {
  const router = useRouter();
  const [step, setStep] = useState<RecoveryStep>("email");
  const [targetEmail, setTargetEmail] = useState("");
  const [expiryMinutes, setExpiryMinutes] = useState(5);
  const [resendCooldownSeconds, setResendCooldownSeconds] = useState(60);
  const [showPassword, setShowPassword] = useState(false);
  const [isRequestingOtp, setIsRequestingOtp] = useState(false);
  const [isUpdatingPassword, setIsUpdatingPassword] = useState(false);

  const emailForm = useForm<ForgotPasswordFormValues>({
    mode: "onSubmit",
    reValidateMode: "onChange",
    shouldFocusError: true,
    resolver: createZodResolver(forgotPasswordFormSchema),
    defaultValues: { email: "" },
  });

  const resetForm = useForm<ResetPasswordFormValues>({
    mode: "onSubmit",
    reValidateMode: "onChange",
    shouldFocusError: true,
    resolver: createZodResolver(resetPasswordFormSchema),
    defaultValues: {
      password: "",
      confirmPassword: "",
    },
  });

  const watchedPassword = useWatch({
    control: resetForm.control,
    name: "password",
    defaultValue: "",
  });
  const watchedConfirmPassword = useWatch({
    control: resetForm.control,
    name: "confirmPassword",
    defaultValue: "",
  });

  const handleRequestOtp = async (values: ForgotPasswordFormValues) => {
    if (isRequestingOtp) return;
    setIsRequestingOtp(true);

    showLoadingToast(FORGOT_TOAST_ID, "Sending verification code...");
    try {
      const response = await requestForgotPassword(values);
      setTargetEmail(values.email);
      setExpiryMinutes(response.expiresInMinutes);
      setResendCooldownSeconds(response.resendCooldownSeconds);
      setStep("otp");
      showSuccessToast(FORGOT_TOAST_ID, response.message);
    } catch (error) {
      showErrorToast(
        FORGOT_TOAST_ID,
        sanitizeClientErrorMessage(
          error,
          "Unable to send verification code right now. Please try again.",
        ),
      );
    } finally {
      setIsRequestingOtp(false);
    }
  };

  const handleVerifyResetOtp = async (otp: string) => {
    showLoadingToast(FORGOT_TOAST_ID, "Verifying reset code...");
    try {
      await verifyResetOtp({ email: targetEmail, otp });
      showSuccessToast(
        FORGOT_TOAST_ID,
        "Verification code confirmed. Set your new password.",
      );
      setStep("reset");
    } catch (error) {
      showErrorToast(
        FORGOT_TOAST_ID,
        sanitizeClientErrorMessage(
          error,
          "Invalid or expired verification code. Please try again.",
        ),
      );
    }
  };

  const handleResendResetOtp = async (): Promise<number> => {
    showLoadingToast(FORGOT_TOAST_ID, "Sending new verification code...");
    try {
      const response = await requestForgotPassword({ email: targetEmail });
      showSuccessToast(FORGOT_TOAST_ID, response.message);
      return response.resendCooldownSeconds;
    } catch (error) {
      showErrorToast(
        FORGOT_TOAST_ID,
        sanitizeClientErrorMessage(
          error,
          "Unable to send a new verification code right now.",
        ),
      );
      throw error;
    }
  };

  const handleSetNewPassword = async (values: ResetPasswordFormValues) => {
    if (isUpdatingPassword) return;
    setIsUpdatingPassword(true);

    showLoadingToast(FORGOT_TOAST_ID, "Updating your password...");
    try {
      await submitResetPassword({
        email: targetEmail,
        password: values.password,
        confirmPassword: values.confirmPassword,
      });
      setStep("completed");
      showSuccessToast(FORGOT_TOAST_ID, "Password updated successfully.");
      router.replace("/login");
    } catch (error) {
      showErrorToast(
        FORGOT_TOAST_ID,
        sanitizeClientErrorMessage(
          error,
          "Unable to update password. Please verify your code and try again.",
        ),
      );
    } finally {
      setIsUpdatingPassword(false);
    }
  };

  const headingByStep: Record<
    RecoveryStep,
    { eyebrow: string; title: string; description: string }
  > = {
    email: {
      eyebrow: "Password Recovery",
      title: "Forgot your password?",
      description:
        "Enter your registered email address and we will send a 6-digit verification code.",
    },
    otp: {
      eyebrow: "Password Recovery",
      title: "Verify your email",
      description:
        "Enter the 6-digit verification code sent to your email address to authorize a password reset.",
    },
    reset: {
      eyebrow: "Password Recovery",
      title: "Set a new password",
      description:
        "Choose a strong new password for your AROWHEY++ customer account.",
    },
    completed: {
      eyebrow: "Password Recovery",
      title: "Password updated",
      description:
        "Your password has been changed cleanly. Sign in with your new password.",
    },
  };

  const meta = headingByStep[step];

  return (
    <AuthShell
      eyebrow={meta.eyebrow}
      title={meta.title}
      description={meta.description}
    >
      {step === "email" && (
        <form
          onSubmit={emailForm.handleSubmit(handleRequestOtp)}
          className="space-y-4"
          noValidate
          data-testid="forgot-password-form"
        >
          <div>
            <label
              htmlFor="forgot-email"
              className="mb-1.5 block text-sm font-medium text-ink"
            >
              Email address
            </label>
            <input
              id="forgot-email"
              type="email"
              autoComplete="email"
              placeholder="you@example.com"
              {...emailForm.register("email")}
              aria-invalid={emailForm.formState.errors.email ? "true" : "false"}
              aria-describedby={
                emailForm.formState.errors.email ? "forgot-email-error" : undefined
              }
              className={getAuthInputClassName(Boolean(emailForm.formState.errors.email))}
            />
            <FormFieldError
              id="forgot-email-error"
              message={emailForm.formState.errors.email?.message}
            />
          </div>

          <Button
            type="submit"
            variant="primary"
            size="md"
            disabled={isRequestingOtp}
            className="w-full"
            data-testid="send-otp-button"
          >
            {isRequestingOtp ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                Sending OTP...
              </>
            ) : (
              <>
                <Mail className="h-4 w-4" aria-hidden="true" />
                Send OTP
              </>
            )}
          </Button>

          <p className="text-center text-sm text-ink-secondary">
            Remembered your password?{" "}
            <Link
              href="/login"
              className="font-semibold text-ink underline underline-offset-4"
            >
              Sign in
            </Link>
          </p>
        </form>
      )}

      {step === "otp" && (
        <OtpVerificationStep
          email={targetEmail}
          expiryMinutes={expiryMinutes}
          resendCooldownSeconds={resendCooldownSeconds}
          heading="Verify reset code"
          description={`If an account exists for ${targetEmail}, a 6-digit password reset code has been sent. Enter it below within ${expiryMinutes} minutes.`}
          changeEmailLabel="Change email"
          onVerifyOtp={handleVerifyResetOtp}
          onResendOtp={handleResendResetOtp}
          onChangeEmail={() => setStep("email")}
        />
      )}

      {step === "reset" && (
        <form
          onSubmit={resetForm.handleSubmit(handleSetNewPassword)}
          className="space-y-4"
          noValidate
          data-testid="reset-password-form"
        >
          <div>
            <label
              htmlFor="reset-password"
              className="mb-1.5 block text-sm font-medium text-ink"
            >
              New password
            </label>
            <div className="relative">
              <input
                id="reset-password"
                type={showPassword ? "text" : "password"}
                autoComplete="new-password"
                placeholder="Min 8 chars, upper, lower & number"
                {...resetForm.register("password", {
                  onChange: () => {
                    if (resetForm.formState.errors.confirmPassword) {
                      void resetForm.trigger("confirmPassword");
                    }
                  },
                })}
                aria-invalid={resetForm.formState.errors.password ? "true" : "false"}
                aria-describedby={
                  resetForm.formState.errors.password
                    ? "reset-password-error reset-password-rules"
                    : "reset-password-rules"
                }
                className={getAuthInputClassName(
                  Boolean(resetForm.formState.errors.password),
                  "pr-11",
                )}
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
              id="reset-password-error"
              message={resetForm.formState.errors.password?.message}
            />
            <PasswordChecklist
              id="reset-password-rules"
              password={watchedPassword}
              confirmPassword={watchedConfirmPassword}
              showMismatchHint={watchedConfirmPassword.length > 0}
              showUnmetAsError={Boolean(resetForm.formState.errors.password)}
            />
          </div>

          <div>
            <label
              htmlFor="reset-confirmPassword"
              className="mb-1.5 block text-sm font-medium text-ink"
            >
              Confirm new password
            </label>
            <input
              id="reset-confirmPassword"
              type={showPassword ? "text" : "password"}
              autoComplete="new-password"
              placeholder="Re-enter your new password"
              {...resetForm.register("confirmPassword")}
              aria-invalid={
                resetForm.formState.errors.confirmPassword ? "true" : "false"
              }
              aria-describedby={
                resetForm.formState.errors.confirmPassword
                  ? "reset-confirmPassword-error"
                  : undefined
              }
              className={getAuthInputClassName(
                Boolean(resetForm.formState.errors.confirmPassword),
              )}
            />
            <FormFieldError
              id="reset-confirmPassword-error"
              message={resetForm.formState.errors.confirmPassword?.message}
            />
          </div>

          <Button
            type="submit"
            variant="primary"
            size="md"
            disabled={isUpdatingPassword}
            className="w-full"
          >
            {isUpdatingPassword ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                Updating password...
              </>
            ) : (
              "Update Password"
            )}
          </Button>
        </form>
      )}

      {step === "completed" && (
        <div className="space-y-4 rounded-xl border border-success-border bg-success-bg/60 p-5 text-center">
          <CheckCircle2 className="mx-auto h-8 w-8 text-success" aria-hidden="true" />
          <p className="text-sm font-semibold text-ink">
            Your password has been updated.
          </p>
          <p className="text-sm text-ink-secondary">
            You can now sign in with your new password.
          </p>
          <ButtonLink href="/login" variant="primary" size="md" className="w-full">
            Continue to Sign In
          </ButtonLink>
        </div>
      )}
    </AuthShell>
  );
}
