import { z } from "zod";

export const INDIAN_MOBILE_REGEX = /^[6-9]\d{9}$/;
export const INDIAN_PIN_REGEX = /^[1-9][0-9]{5}$/;
export const PASSWORD_POLICY_REGEX = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,72}$/;
export const OTP_CODE_REGEX = /^\d{6}$/;

export const registerFormSchema = z
  .object({
    fullName: z
      .string()
      .trim()
      .min(1, "Full name is required")
      .min(2, "Full name must be at least 2 characters")
      .max(100, "Full name cannot exceed 100 characters"),
    email: z
      .string()
      .trim()
      .toLowerCase()
      .min(1, "Email address is required")
      .email("Please enter a valid email address"),
    mobileNumber: z
      .string()
      .trim()
      .min(1, "Mobile number is required")
      .regex(INDIAN_MOBILE_REGEX, "Enter a valid 10-digit Indian mobile number"),
    password: z
      .string()
      .min(1, "Password is required")
      .min(8, "Password must be at least 8 characters")
      .max(72, "Password cannot exceed 72 characters")
      .regex(
        PASSWORD_POLICY_REGEX,
        "Password must include uppercase, lowercase, and at least one number",
      ),
    confirmPassword: z.string().min(1, "Please confirm your password"),
  })
  .refine((data) => data.password === data.confirmPassword, {
    path: ["confirmPassword"],
    message: "Passwords do not match",
  });

export const loginFormSchema = z.object({
  email: z
    .string()
    .trim()
    .toLowerCase()
    .min(1, "Email address is required")
    .email("Please enter a valid email address"),
  password: z.string().min(1, "Password is required").max(72, "Password is invalid"),
});

export const forgotPasswordFormSchema = z.object({
  email: z
    .string()
    .trim()
    .toLowerCase()
    .min(1, "Email address is required")
    .email("Please enter a valid email address"),
});

export const otpVerifyFormSchema = z.object({
  otp: z
    .string()
    .trim()
    .min(1, "Verification code is required")
    .regex(OTP_CODE_REGEX, "Enter the 6-digit numeric verification code"),
});

export const resetPasswordFormSchema = z
  .object({
    password: z
      .string()
      .min(1, "New password is required")
      .min(8, "Password must be at least 8 characters")
      .max(72, "Password cannot exceed 72 characters")
      .regex(
        PASSWORD_POLICY_REGEX,
        "Password must include uppercase, lowercase, and at least one number",
      ),
    confirmPassword: z.string().min(1, "Please confirm your password"),
  })
  .refine((data) => data.password === data.confirmPassword, {
    path: ["confirmPassword"],
    message: "Passwords do not match",
  });

export const addressFormSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(2, "Full name must be at least 2 characters")
    .max(100, "Full name cannot exceed 100 characters"),
  mobileNumber: z
    .string()
    .trim()
    .regex(INDIAN_MOBILE_REGEX, "Enter a valid 10-digit Indian mobile number"),
  houseFlatBuilding: z
    .string()
    .trim()
    .min(2, "House / Flat / Building is required")
    .max(150, "House / Flat / Building cannot exceed 150 characters"),
  streetAreaLocality: z
    .string()
    .trim()
    .min(2, "Street / Area / Locality is required")
    .max(180, "Street / Area / Locality cannot exceed 180 characters"),
  landmark: z
    .string()
    .trim()
    .max(150, "Landmark cannot exceed 150 characters")
    .optional(),
  city: z
    .string()
    .trim()
    .min(2, "City is required")
    .max(100, "City cannot exceed 100 characters"),
  state: z
    .string()
    .trim()
    .min(2, "State is required")
    .max(100, "State cannot exceed 100 characters"),
  pinCode: z
    .string()
    .trim()
    .regex(INDIAN_PIN_REGEX, "Enter a valid 6-digit Indian PIN code"),
  isDefault: z.boolean().optional(),
});

export type RegisterFormValues = z.infer<typeof registerFormSchema>;
export type LoginFormValues = z.infer<typeof loginFormSchema>;
export type ForgotPasswordFormValues = z.infer<typeof forgotPasswordFormSchema>;
export type OtpVerifyFormValues = z.infer<typeof otpVerifyFormSchema>;
export type ResetPasswordFormValues = z.infer<typeof resetPasswordFormSchema>;
export type AddressFormValues = z.infer<typeof addressFormSchema>;

/**
 * Only permit relative in-app paths for post-auth redirects (prevents open redirect attacks).
 */
export function resolveSafeNextPath(
  nextParam: string | null | undefined,
  fallback = "/checkout",
): string {
  if (!nextParam) return fallback;
  const trimmed = nextParam.trim();
  if (!trimmed.startsWith("/") || trimmed.startsWith("//")) {
    return fallback;
  }
  return trimmed;
}

export function isAdminPanelRole(role: string | null | undefined): boolean {
  return role === "admin" || role === "staff";
}

/**
 * Only permit relative `/admin` destinations (never `/admin/login`) for post-admin-login redirects.
 */
export function resolveSafeAdminNextPath(
  nextParam: string | null | undefined,
  fallback = "/admin",
): string {
  if (!nextParam) return fallback;
  const trimmed = nextParam.trim();
  if (
    !trimmed.startsWith("/admin") ||
    trimmed.startsWith("//") ||
    trimmed === "/admin/login" ||
    trimmed.startsWith("/admin/login?") ||
    trimmed.startsWith("/admin/login/")
  ) {
    return fallback;
  }
  if (trimmed.length > 6 && trimmed[6] !== "/" && trimmed[6] !== "?") {
    return fallback;
  }
  return trimmed;
}
