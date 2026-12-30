import crypto from "node:crypto";
import bcrypt from "bcryptjs";
import type { CookieOptions, Response } from "express";
import jwt, { type SignOptions } from "jsonwebtoken";
import { env } from "../config/env";
import type { OtpPurpose } from "../models/otpVerification.model";
import type { UserRole } from "../models/user.model";

export const ACCESS_COOKIE_NAME = "arowhey_access_token";
export const REFRESH_COOKIE_NAME = "arowhey_refresh_token";
export const RESET_AUTH_COOKIE_NAME = "arowhey_reset_auth";

const BCRYPT_SALT_ROUNDS = 12;
const RESET_AUTH_TTL_MS = 10 * 60 * 1000;

export interface AuthTokenInput {
  userId: string;
  role: UserRole;
  tokenVersion: number;
}

export interface VerifiedAuthToken {
  sub: string;
  role: UserRole;
  tv: number;
  tokenType: "access" | "refresh";
}

function parseDurationToMs(duration: string, fallbackMs: number): number {
  const match = /^(\d+)([smhd])$/.exec(duration.trim());
  if (!match) {
    return fallbackMs;
  }

  const amount = Number(match[1]);
  const unit = match[2];
  const multipliers: Record<string, number> = {
    s: 1000,
    m: 60 * 1000,
    h: 60 * 60 * 1000,
    d: 24 * 60 * 60 * 1000,
  };

  return amount * (multipliers[unit] ?? fallbackMs);
}

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, BCRYPT_SALT_ROUNDS);
}

export async function verifyPassword(
  password: string,
  passwordHash: string,
): Promise<boolean> {
  return bcrypt.compare(password, passwordHash);
}

export function generateNumericOtp(): string {
  return crypto.randomInt(0, 1_000_000).toString().padStart(6, "0");
}

export function hashOtpCode(params: {
  email: string;
  purpose: OtpPurpose;
  otp: string;
}): string {
  return crypto
    .createHmac("sha256", env.OTP_HASH_SECRET)
    .update(`${params.email.trim().toLowerCase()}:${params.purpose}:${params.otp}`)
    .digest("hex");
}

export function verifyOtpHash(params: {
  email: string;
  purpose: OtpPurpose;
  otp: string;
  expectedHash: string;
}): boolean {
  const candidateHash = hashOtpCode({
    email: params.email,
    purpose: params.purpose,
    otp: params.otp,
  });

  const expectedBuffer = Buffer.from(params.expectedHash, "hex");
  const candidateBuffer = Buffer.from(candidateHash, "hex");

  if (expectedBuffer.length !== candidateBuffer.length) {
    return false;
  }

  return crypto.timingSafeEqual(expectedBuffer, candidateBuffer);
}

export function signAccessToken(input: AuthTokenInput): string {
  const options: SignOptions = {
    expiresIn: env.JWT_ACCESS_EXPIRES_IN as SignOptions["expiresIn"],
    issuer: "arowhey-api",
    audience: "arowhey-client",
  };

  return jwt.sign(
    {
      sub: input.userId,
      role: input.role,
      tv: input.tokenVersion,
      tokenType: "access",
    },
    env.JWT_ACCESS_SECRET,
    options,
  );
}

export function signRefreshToken(input: AuthTokenInput): string {
  const options: SignOptions = {
    expiresIn: env.JWT_REFRESH_EXPIRES_IN as SignOptions["expiresIn"],
    issuer: "arowhey-api",
    audience: "arowhey-client",
  };

  return jwt.sign(
    {
      sub: input.userId,
      role: input.role,
      tv: input.tokenVersion,
      tokenType: "refresh",
    },
    env.JWT_REFRESH_SECRET,
    options,
  );
}

function verifyTokenWithSecret(
  token: string,
  secret: string,
  expectedType: "access" | "refresh",
): VerifiedAuthToken {
  const decoded = jwt.verify(token, secret, {
    issuer: "arowhey-api",
    audience: "arowhey-client",
  });

  if (
    typeof decoded !== "object" ||
    decoded === null ||
    typeof decoded.sub !== "string" ||
    (decoded.role !== "customer" &&
      decoded.role !== "admin" &&
      decoded.role !== "staff") ||
    typeof decoded.tv !== "number" ||
    decoded.tokenType !== expectedType
  ) {
    throw new Error("Invalid authentication token payload");
  }

  return {
    sub: decoded.sub,
    role: decoded.role,
    tv: decoded.tv,
    tokenType: expectedType,
  };
}

export function verifyAccessToken(token: string): VerifiedAuthToken {
  return verifyTokenWithSecret(token, env.JWT_ACCESS_SECRET, "access");
}

export function verifyRefreshToken(token: string): VerifiedAuthToken {
  return verifyTokenWithSecret(token, env.JWT_REFRESH_SECRET, "refresh");
}

export function hashResetToken(rawToken: string): string {
  return crypto.createHash("sha256").update(rawToken).digest("hex");
}

export function generateResetToken(): { rawToken: string; tokenHash: string } {
  const rawToken = crypto.randomBytes(32).toString("hex");
  return {
    rawToken,
    tokenHash: hashResetToken(rawToken),
  };
}

export function getAuthCookieOptions(
  isProduction: boolean = env.NODE_ENV === "production",
): CookieOptions {
  return {
    httpOnly: true,
    sameSite: isProduction ? "none" : "lax",
    secure: isProduction,
  };
}

export function setAuthCookies(
  res: Response,
  accessToken: string,
  refreshToken: string,
): void {
  const base = getAuthCookieOptions();

  res.cookie(ACCESS_COOKIE_NAME, accessToken, {
    ...base,
    path: "/",
    maxAge: parseDurationToMs(env.JWT_ACCESS_EXPIRES_IN, 15 * 60 * 1000),
  });

  res.cookie(REFRESH_COOKIE_NAME, refreshToken, {
    ...base,
    path: "/api/v1/auth",
    maxAge: parseDurationToMs(env.JWT_REFRESH_EXPIRES_IN, 7 * 24 * 60 * 60 * 1000),
  });
}

export function clearAuthCookies(res: Response): void {
  const base = getAuthCookieOptions();

  res.clearCookie(ACCESS_COOKIE_NAME, {
    ...base,
    path: "/",
  });

  res.clearCookie(REFRESH_COOKIE_NAME, {
    ...base,
    path: "/api/v1/auth",
  });
}

export function setResetAuthCookie(res: Response, rawToken: string): void {
  res.cookie(RESET_AUTH_COOKIE_NAME, rawToken, {
    ...getAuthCookieOptions(),
    path: "/api/v1/auth/reset-password",
    maxAge: RESET_AUTH_TTL_MS,
  });
}

export function clearResetAuthCookie(res: Response): void {
  res.clearCookie(RESET_AUTH_COOKIE_NAME, {
    ...getAuthCookieOptions(),
    path: "/api/v1/auth/reset-password",
  });
}
