"use client";

import { ForgotPasswordView } from "@/components/auth/ForgotPasswordView";

/**
 * Password recovery uses email OTP verification rather than URL tokens
 * to prevent exposing OTP values or reset credentials in URLs.
 */
export function ResetPasswordView() {
  return <ForgotPasswordView />;
}
