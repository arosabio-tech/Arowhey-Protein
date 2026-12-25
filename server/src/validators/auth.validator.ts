import { z } from "zod";

const INDIAN_MOBILE_REGEX = /^[6-9]\d{9}$/;
const PASSWORD_POLICY_REGEX = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,72}$/;
const OTP_CODE_REGEX = /^\d{6}$/;

export const passwordSchema = z
  .string()
  .min(8, "Password must be at least 8 characters")
  .max(72, "Password cannot exceed 72 characters")
  .regex(
    PASSWORD_POLICY_REGEX,
    "Password must include at least one uppercase letter, one lowercase letter, and one number",
  );

const emailSchema = z
  .string()
  .trim()
  .toLowerCase()
  .email("Please provide a valid email address");

const otpCodeSchema = z
  .string()
  .trim()
  .regex(OTP_CODE_REGEX, "Please enter a valid 6-digit verification code");

export const registerBodySchema = z
  .object({
    fullName: z
      .string()
      .trim()
      .min(2, "Full name must be at least 2 characters")
      .max(100, "Full name cannot exceed 100 characters"),
    email: emailSchema,
    mobileNumber: z
      .string()
      .trim()
      .regex(INDIAN_MOBILE_REGEX, "Please provide a valid 10-digit Indian mobile number"),
    password: passwordSchema,
    confirmPassword: z.string().min(1, "Please confirm your password"),
  })
  .strict()
  .refine((data) => data.password === data.confirmPassword, {
    path: ["confirmPassword"],
    message: "Passwords do not match",
  });

export const verifyRegistrationOtpBodySchema = z
  .object({
    email: emailSchema,
    otp: otpCodeSchema,
  })
  .strict();

export const resendRegistrationOtpBodySchema = z
  .object({
    email: emailSchema,
  })
  .strict();

export const loginBodySchema = z
  .object({
    email: emailSchema,
    password: z.string().min(1, "Password is required").max(72, "Password is invalid"),
  })
  .strict();

export const forgotPasswordBodySchema = z
  .object({
    email: emailSchema,
  })
  .strict();

export const verifyResetOtpBodySchema = z
  .object({
    email: emailSchema,
    otp: otpCodeSchema,
  })
  .strict();

export const resetPasswordBodySchema = z
  .object({
    email: emailSchema,
    password: passwordSchema,
    confirmPassword: z.string().min(1, "Please confirm your password"),
  })
  .strict()
  .refine((data) => data.password === data.confirmPassword, {
    path: ["confirmPassword"],
    message: "Passwords do not match",
  });

export type RegisterBody = z.infer<typeof registerBodySchema>;
export type VerifyRegistrationOtpBody = z.infer<typeof verifyRegistrationOtpBodySchema>;
export type ResendRegistrationOtpBody = z.infer<typeof resendRegistrationOtpBodySchema>;
export type LoginBody = z.infer<typeof loginBodySchema>;
export type ForgotPasswordBody = z.infer<typeof forgotPasswordBodySchema>;
export type VerifyResetOtpBody = z.infer<typeof verifyResetOtpBodySchema>;
export type ResetPasswordBody = z.infer<typeof resetPasswordBodySchema>;
