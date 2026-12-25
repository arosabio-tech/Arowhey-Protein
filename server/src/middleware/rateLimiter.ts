import type { Request } from "express";
import rateLimit from "express-rate-limit";
import { env } from "../config/env";

export const apiRateLimiter = rateLimit({
  windowMs: env.RATE_LIMIT_WINDOW_MS,
  max: env.RATE_LIMIT_MAX,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many requests, please try again later.",
  },
});

export const authRateLimiter = rateLimit({
  windowMs: env.AUTH_RATE_LIMIT_WINDOW_MS,
  max: env.AUTH_RATE_LIMIT_MAX,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  skipSuccessfulRequests: false,
  message: {
    success: false,
    message: "Too many authentication attempts, please try again later.",
  },
});

export const otpEmailRateLimiter = rateLimit({
  windowMs: env.AUTH_RATE_LIMIT_WINDOW_MS,
  max: Math.max(5, Math.min(10, env.AUTH_RATE_LIMIT_MAX)),
  standardHeaders: "draft-8",
  legacyHeaders: false,
  keyGenerator: (req: Request): string => {
    const rawEmail =
      typeof req.body === "object" &&
      req.body !== null &&
      "email" in req.body &&
      typeof (req.body as { email?: unknown }).email === "string"
        ? (req.body as { email: string }).email.trim().toLowerCase()
        : "";
    return `${req.path}:${rawEmail || "anonymous"}`;
  },
  message: {
    success: false,
    message:
      "Too many OTP verification requests for this email address. Please try again later.",
  },
});
