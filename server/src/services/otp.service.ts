import type { Types } from "mongoose";
import { env } from "../config/env";
import {
  OtpVerification,
  type OtpPurpose,
  type OtpVerificationDocument,
} from "../models/otpVerification.model";
import { ApiError } from "../utils/ApiError";
import { generateNumericOtp, hashOtpCode, verifyOtpHash } from "../utils/auth";

export interface IssueOtpResult {
  throttledByCooldown: boolean;
  retryAfterSeconds?: number;
  otp?: string;
  challengeId?: string;
  expiresInMinutes: number;
  resendCooldownSeconds: number;
}

export async function issueOtpChallenge(params: {
  email: string;
  purpose: OtpPurpose;
  userId?: Types.ObjectId | null;
  enforceCooldown?: boolean;
}): Promise<IssueOtpResult> {
  const normalizedEmail = params.email.trim().toLowerCase();
  const now = new Date();
  const cooldownMs = env.OTP_RESEND_COOLDOWN_SECONDS * 1000;
  const expiryMs = env.OTP_EXPIRY_MINUTES * 60 * 1000;

  const activeChallenge = await OtpVerification.findOne({
    email: normalizedEmail,
    purpose: params.purpose,
    consumedAt: null,
  });

  if (activeChallenge) {
    const elapsedMs = now.getTime() - activeChallenge.lastSentAt.getTime();
    if (elapsedMs < cooldownMs && activeChallenge.expiresAt.getTime() > now.getTime()) {
      const retryAfterSeconds = Math.max(
        1,
        Math.ceil((cooldownMs - elapsedMs) / 1000),
      );
      if (params.enforceCooldown !== false) {
        throw new ApiError(
          429,
          `Please wait ${retryAfterSeconds} seconds before requesting a new verification code.`,
        );
      }
      return {
        throttledByCooldown: true,
        retryAfterSeconds,
        expiresInMinutes: env.OTP_EXPIRY_MINUTES,
        resendCooldownSeconds: env.OTP_RESEND_COOLDOWN_SECONDS,
      };
    }
  }

  // Invalidate any previous unconsumed challenges for this (email, purpose) before issuing a new one
  await OtpVerification.updateMany(
    { email: normalizedEmail, purpose: params.purpose, consumedAt: null },
    { $set: { consumedAt: now } },
  );

  const otp = generateNumericOtp();
  const otpHash = hashOtpCode({
    email: normalizedEmail,
    purpose: params.purpose,
    otp,
  });

  const created = await OtpVerification.create({
    userId: params.userId ?? null,
    email: normalizedEmail,
    purpose: params.purpose,
    otpHash,
    expiresAt: new Date(now.getTime() + expiryMs),
    attempts: 0,
    maxAttempts: env.OTP_MAX_ATTEMPTS,
    lastSentAt: now,
  });

  return {
    throttledByCooldown: false,
    otp,
    challengeId: created._id.toString(),
    expiresInMinutes: env.OTP_EXPIRY_MINUTES,
    resendCooldownSeconds: env.OTP_RESEND_COOLDOWN_SECONDS,
  };
}

export async function rollbackUnsentOtpChallenge(
  challengeId: string | undefined,
): Promise<void> {
  if (!challengeId) return;
  await OtpVerification.deleteOne({ _id: challengeId });
}

export async function invalidateActiveOtpChallenges(
  email: string,
  purpose: OtpPurpose,
): Promise<void> {
  await OtpVerification.updateMany(
    {
      email: email.trim().toLowerCase(),
      purpose,
      consumedAt: null,
    },
    { $set: { consumedAt: new Date() } },
  );
}

export async function verifyAndConsumeOtpChallenge(params: {
  email: string;
  purpose: OtpPurpose;
  otp: string;
}): Promise<OtpVerificationDocument> {
  const normalizedEmail = params.email.trim().toLowerCase();
  const now = new Date();

  const challenge = await OtpVerification.findOne({
    email: normalizedEmail,
    purpose: params.purpose,
    consumedAt: null,
  }).select("+otpHash");

  if (!challenge) {
    throw new ApiError(400, "Verification code is invalid or has expired.");
  }

  if (challenge.expiresAt.getTime() <= now.getTime()) {
    await OtpVerification.updateOne(
      { _id: challenge._id, consumedAt: null },
      { $set: { consumedAt: now } },
    );
    throw new ApiError(
      400,
      "Verification code has expired. Please request a new code.",
    );
  }

  if (challenge.attempts >= challenge.maxAttempts) {
    await OtpVerification.updateOne(
      { _id: challenge._id, consumedAt: null },
      { $set: { consumedAt: now } },
    );
    throw new ApiError(
      429,
      "Maximum verification attempts exceeded. Please request a new code.",
    );
  }

  const otpMatches = verifyOtpHash({
    email: normalizedEmail,
    purpose: params.purpose,
    otp: params.otp,
    expectedHash: challenge.otpHash,
  });

  if (!otpMatches) {
    const incremented = await OtpVerification.findOneAndUpdate(
      { _id: challenge._id, consumedAt: null },
      { $inc: { attempts: 1 } },
      { new: true },
    );

    if (incremented && incremented.attempts >= incremented.maxAttempts) {
      await OtpVerification.updateOne(
        { _id: challenge._id, consumedAt: null },
        { $set: { consumedAt: now } },
      );
      throw new ApiError(
        429,
        "Maximum verification attempts exceeded. Please request a new code.",
      );
    }

    throw new ApiError(400, "Invalid verification code. Please check and try again.");
  }

  // Atomic one-time consumption prevents concurrent requests from reusing the same code
  const consumed = await OtpVerification.findOneAndUpdate(
    {
      _id: challenge._id,
      consumedAt: null,
      expiresAt: { $gt: now },
      attempts: { $lt: challenge.maxAttempts },
    },
    {
      $set: {
        consumedAt: now,
        verifiedAt: now,
      },
      $inc: { attempts: 1 },
    },
    { new: true },
  );

  if (!consumed) {
    throw new ApiError(
      400,
      "Verification code is invalid, expired, or has already been used.",
    );
  }

  return consumed;
}
