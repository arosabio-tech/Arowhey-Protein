"use client";

import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { ArrowLeft, Loader2, MailCheck, RefreshCw, ShieldCheck } from "lucide-react";
import {
  FormFieldError,
  getAuthInputClassName,
} from "@/components/auth/FormFieldError";
import { Button } from "@/components/ui/Button";
import {
  type OtpVerifyFormValues,
  otpVerifyFormSchema,
} from "@/lib/authValidation";
import { createZodResolver } from "@/lib/zodForm";

interface OtpVerificationStepProps {
  email: string;
  expiryMinutes: number;
  resendCooldownSeconds: number;
  heading?: string;
  description?: string;
  changeEmailLabel?: string;
  onVerifyOtp: (otp: string) => Promise<void>;
  onResendOtp: () => Promise<number | void>;
  onChangeEmail: () => void;
}

export function OtpVerificationStep({
  email,
  expiryMinutes,
  resendCooldownSeconds,
  heading = "Verify your email",
  description,
  changeEmailLabel = "Change email",
  onVerifyOtp,
  onResendOtp,
  onChangeEmail,
}: OtpVerificationStepProps) {
  const [secondsLeft, setSecondsLeft] = useState(resendCooldownSeconds);
  const [isResending, setIsResending] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<OtpVerifyFormValues>({
    mode: "onSubmit",
    reValidateMode: "onChange",
    shouldFocusError: true,
    resolver: createZodResolver(otpVerifyFormSchema),
    defaultValues: { otp: "" },
  });

  useEffect(() => {
    if (secondsLeft <= 0) return;

    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);

    return () => window.clearInterval(timer);
  }, [secondsLeft]);

  const handleVerifySubmit = async (values: OtpVerifyFormValues) => {
    if (isSubmitting || isResending) return;
    await onVerifyOtp(values.otp.trim());
  };

  const handleResendClick = async () => {
    if (secondsLeft > 0 || isResending || isSubmitting) return;
    setIsResending(true);
    try {
      const nextCooldown = await onResendOtp();
      reset({ otp: "" });
      setSecondsLeft(
        typeof nextCooldown === "number" && nextCooldown > 0
          ? nextCooldown
          : resendCooldownSeconds,
      );
    } catch {
      // Error toast is handled by the parent workflow handler
    } finally {
      setIsResending(false);
    }
  };

  return (
    <div className="space-y-5" data-testid="otp-verification-step">
      <div className="rounded-xl border border-border-subtle bg-surface p-4 space-y-2">
        <div className="flex items-center gap-2 text-navy">
          <MailCheck className="h-5 w-5 text-primary" aria-hidden="true" />
          <h2 className="font-display text-xl font-semibold text-ink">{heading}</h2>
        </div>
        <p className="text-sm leading-relaxed text-ink-secondary">
          {description ??
            `We sent a 6-digit verification code to ${email}. Enter the code below within ${expiryMinutes} minutes.`}
        </p>
      </div>

      <form
        onSubmit={handleSubmit(handleVerifySubmit)}
        className="space-y-4"
        noValidate
        data-testid="otp-verify-form"
      >
        <div>
          <label htmlFor="otp-code" className="mb-1.5 block text-sm font-medium text-ink">
            6-digit verification code
          </label>
          <input
            id="otp-code"
            type="text"
            inputMode="numeric"
            autoComplete="one-time-code"
            maxLength={6}
            placeholder="000000"
            {...register("otp")}
            aria-invalid={errors.otp ? "true" : "false"}
            aria-describedby={errors.otp ? "otp-code-error otp-code-hint" : "otp-code-hint"}
            className={getAuthInputClassName(
              Boolean(errors.otp),
              "text-center font-mono text-lg font-bold tracking-[0.35em] placeholder:tracking-[0.25em]",
            )}
          />
          <FormFieldError id="otp-code-error" message={errors.otp?.message} />
          <p id="otp-code-hint" className="mt-1.5 flex items-center gap-1.5 text-xs text-ink-muted">
            <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-navy" aria-hidden="true" />
            Code expires in {expiryMinutes} minutes. Never share this OTP with anyone.
          </p>
        </div>

        <Button
          type="submit"
          variant="primary"
          size="md"
          disabled={isSubmitting || isResending}
          className="w-full"
          data-testid="verify-otp-button"
        >
          {isSubmitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              Verifying OTP...
            </>
          ) : (
            "Verify OTP"
          )}
        </Button>
      </form>

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border-subtle pt-4 text-xs">
        <button
          type="button"
          onClick={() => void handleResendClick()}
          disabled={secondsLeft > 0 || isResending || isSubmitting}
          data-testid="resend-otp-button"
          className="inline-flex items-center gap-1.5 font-semibold text-navy underline-offset-4 hover:underline disabled:cursor-not-allowed disabled:text-ink-muted disabled:no-underline"
        >
          {isResending ? (
            <>
              <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
              Sending new code...
            </>
          ) : (
            <>
              <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
              {secondsLeft > 0 ? `Resend OTP in ${secondsLeft}s` : "Resend OTP"}
            </>
          )}
        </button>

        <button
          type="button"
          onClick={onChangeEmail}
          disabled={isSubmitting || isResending}
          data-testid="otp-change-email-button"
          className="inline-flex items-center gap-1 font-medium text-ink-secondary underline-offset-4 hover:text-ink hover:underline disabled:opacity-50"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          {changeEmailLabel}
        </button>
      </div>
    </div>
  );
}
