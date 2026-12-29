import { env } from "../config/env";
import { User, type SafeUser, type UserRole, toSafeUser } from "../models/user.model";
import { ApiError } from "../utils/ApiError";
import {
  generateResetToken,
  hashPassword,
  hashResetToken,
  signAccessToken,
  signRefreshToken,
  verifyAccessToken,
  verifyPassword,
  verifyRefreshToken,
} from "../utils/auth";
import type {
  ForgotPasswordBody,
  LoginBody,
  RegisterBody,
  ResendRegistrationOtpBody,
  ResetPasswordBody,
  VerifyRegistrationOtpBody,
  VerifyResetOtpBody,
} from "../validators/auth.validator";
import {
  sendPasswordResetOtpEmail,
  sendRegistrationOtpEmail,
} from "./email.service";
import {
  invalidateActiveOtpChallenges,
  issueOtpChallenge,
  rollbackUnsentOtpChallenge,
  verifyAndConsumeOtpChallenge,
} from "./otp.service";

const RESET_AUTHORIZATION_TTL_MINUTES = 10;
// Precomputed bcrypt hash used when an account is not found so login latency stays uniform.
const DUMMY_BCRYPT_HASH =
  "$2b$12$C6UzMDM.H6dfI/f/IKxGhu6P2kA1jR6j5B7kT2P8uN9vQ3dE1yS6W";

export interface AuthSessionResult {
  user: SafeUser;
  accessToken: string;
  refreshToken: string;
}

export interface RegistrationOtpChallengeResult {
  verificationRequired: true;
  email: string;
  expiresInMinutes: number;
  resendCooldownSeconds: number;
}

export interface ResendRegistrationOtpResult {
  resent: true;
  email: string;
  expiresInMinutes: number;
  resendCooldownSeconds: number;
}

export interface ForgotPasswordResult {
  emailAccepted: true;
  message: string;
  expiresInMinutes: number;
  resendCooldownSeconds: number;
}

export interface VerifyResetOtpResult {
  verified: true;
  email: string;
  resetAuthToken: string;
}

export async function registerCustomer(
  input: RegisterBody,
): Promise<RegistrationOtpChallengeResult> {
  const existingUser = await User.findOne({ email: input.email });
  if (existingUser && existingUser.isEmailVerified) {
    throw new ApiError(409, "An account with this email address already exists.");
  }

  const passwordHash = await hashPassword(input.password);
  let pendingUser = existingUser;

  if (pendingUser) {
    pendingUser.fullName = input.fullName;
    pendingUser.mobileNumber = input.mobileNumber;
    pendingUser.passwordHash = passwordHash;
    pendingUser.role = "customer";
    pendingUser.isActive = false;
    pendingUser.isEmailVerified = false;
    await pendingUser.save();
  } else {
    pendingUser = await User.create({
      fullName: input.fullName,
      email: input.email,
      mobileNumber: input.mobileNumber,
      passwordHash,
      role: "customer",
      isActive: false,
      isEmailVerified: false,
    });
  }

  const issued = await issueOtpChallenge({
    email: pendingUser.email,
    purpose: "registration",
    userId: pendingUser._id,
    enforceCooldown: true,
  });

  if (!issued.otp) {
    throw new ApiError(500, "Unable to generate verification code.");
  }

  try {
    await sendRegistrationOtpEmail({
      toEmail: pendingUser.email,
      fullName: pendingUser.fullName,
      otp: issued.otp,
      expiryMinutes: issued.expiresInMinutes,
    });
  } catch (error) {
    await rollbackUnsentOtpChallenge(issued.challengeId);
    throw error;
  }

  return {
    verificationRequired: true,
    email: pendingUser.email,
    expiresInMinutes: issued.expiresInMinutes,
    resendCooldownSeconds: issued.resendCooldownSeconds,
  };
}

export async function verifyRegistrationOtp(
  input: VerifyRegistrationOtpBody,
): Promise<AuthSessionResult> {
  const userDoc = await User.findOne({ email: input.email });
  if (!userDoc) {
    throw new ApiError(400, "Verification code is invalid or has expired.");
  }

  if (userDoc.isEmailVerified) {
    throw new ApiError(400, "This account is already verified. Please sign in.");
  }

  await verifyAndConsumeOtpChallenge({
    email: userDoc.email,
    purpose: "registration",
    otp: input.otp,
  });

  const now = new Date();
  userDoc.isEmailVerified = true;
  userDoc.emailVerifiedAt = now;
  userDoc.isActive = true;
  userDoc.lastLoginAt = now;
  await userDoc.save();

  const user = toSafeUser(userDoc);
  const accessToken = signAccessToken({
    userId: user.id,
    role: user.role,
    tokenVersion: userDoc.tokenVersion,
  });
  const refreshToken = signRefreshToken({
    userId: user.id,
    role: user.role,
    tokenVersion: userDoc.tokenVersion,
  });

  return { user, accessToken, refreshToken };
}

export async function resendRegistrationOtp(
  input: ResendRegistrationOtpBody,
): Promise<ResendRegistrationOtpResult> {
  const userDoc = await User.findOne({ email: input.email });
  if (!userDoc || userDoc.isEmailVerified) {
    throw new ApiError(
      400,
      "Unable to resend verification code for this email address.",
    );
  }

  const issued = await issueOtpChallenge({
    email: userDoc.email,
    purpose: "registration",
    userId: userDoc._id,
    enforceCooldown: true,
  });

  if (!issued.otp) {
    throw new ApiError(500, "Unable to generate verification code.");
  }

  try {
    await sendRegistrationOtpEmail({
      toEmail: userDoc.email,
      fullName: userDoc.fullName,
      otp: issued.otp,
      expiryMinutes: issued.expiresInMinutes,
    });
  } catch (error) {
    await rollbackUnsentOtpChallenge(issued.challengeId);
    throw error;
  }

  return {
    resent: true,
    email: userDoc.email,
    expiresInMinutes: issued.expiresInMinutes,
    resendCooldownSeconds: issued.resendCooldownSeconds,
  };
}

export const ADMIN_PANEL_ROLES: ReadonlySet<UserRole> = new Set([
  "admin",
  "staff",
]);

export function isAdminPanelRole(role: UserRole): boolean {
  return ADMIN_PANEL_ROLES.has(role);
}

function issueSessionForUser(userDoc: InstanceType<typeof User>): AuthSessionResult {
  const user = toSafeUser(userDoc);
  const accessToken = signAccessToken({
    userId: user.id,
    role: user.role,
    tokenVersion: userDoc.tokenVersion,
  });
  const refreshToken = signRefreshToken({
    userId: user.id,
    role: user.role,
    tokenVersion: userDoc.tokenVersion,
  });

  return { user, accessToken, refreshToken };
}

async function authenticateVerifiedUser(
  input: LoginBody,
  allowedRoles?: ReadonlySet<UserRole>,
): Promise<AuthSessionResult> {
  const userDoc = await User.findOne({ email: input.email }).select("+passwordHash");

  if (!userDoc) {
    await verifyPassword(input.password, DUMMY_BCRYPT_HASH);
    throw new ApiError(401, "Invalid email address or password.");
  }

  const passwordMatches = await verifyPassword(input.password, userDoc.passwordHash);
  if (!passwordMatches) {
    throw new ApiError(401, "Invalid email address or password.");
  }

  if (!userDoc.isEmailVerified) {
    throw new ApiError(
      403,
      "Email verification required. Please verify your account with the 6-digit code sent to your email.",
    );
  }

  if (!userDoc.isActive) {
    throw new ApiError(401, "Invalid email address or password.");
  }

  if (allowedRoles && !allowedRoles.has(userDoc.role)) {
    throw new ApiError(
      403,
      "Administrative access required. Customer accounts cannot sign in to the admin panel.",
    );
  }

  userDoc.lastLoginAt = new Date();
  await userDoc.save();

  return issueSessionForUser(userDoc);
}

export async function loginCustomer(input: LoginBody): Promise<AuthSessionResult> {
  return authenticateVerifiedUser(input);
}

export async function loginAdmin(input: LoginBody): Promise<AuthSessionResult> {
  return authenticateVerifiedUser(input, ADMIN_PANEL_ROLES);
}

async function refreshSessionWithToken(
  rawRefreshToken: string | undefined,
  allowedRoles?: ReadonlySet<UserRole>,
): Promise<AuthSessionResult> {
  if (!rawRefreshToken || rawRefreshToken.trim().length === 0) {
    throw new ApiError(401, "Refresh session is missing. Please log in again.");
  }

  let verified;
  try {
    verified = verifyRefreshToken(rawRefreshToken);
  } catch {
    throw new ApiError(401, "Refresh session is invalid or expired. Please log in again.");
  }

  const userDoc = await User.findById(verified.sub);
  if (
    !userDoc ||
    !userDoc.isActive ||
    !userDoc.isEmailVerified ||
    userDoc.tokenVersion !== verified.tv
  ) {
    throw new ApiError(401, "Account session is unavailable or has been revoked.");
  }

  if (allowedRoles && !allowedRoles.has(userDoc.role)) {
    throw new ApiError(
      403,
      "Administrative access required to maintain this session.",
    );
  }

  return issueSessionForUser(userDoc);
}

export async function refreshCustomerSession(
  rawRefreshToken: string | undefined,
): Promise<AuthSessionResult> {
  return refreshSessionWithToken(rawRefreshToken);
}

export async function refreshAdminSession(
  rawRefreshToken: string | undefined,
): Promise<AuthSessionResult> {
  return refreshSessionWithToken(rawRefreshToken, ADMIN_PANEL_ROLES);
}

export async function revokeUserSessionByTokens(
  rawAccessToken?: string,
  rawRefreshToken?: string,
): Promise<void> {
  let verified: { sub: string; tv: number } | null = null;

  if (typeof rawAccessToken === "string" && rawAccessToken.trim().length > 0) {
    try {
      verified = verifyAccessToken(rawAccessToken);
    } catch {
      verified = null;
    }
  }

  if (!verified && typeof rawRefreshToken === "string" && rawRefreshToken.trim().length > 0) {
    try {
      verified = verifyRefreshToken(rawRefreshToken);
    } catch {
      verified = null;
    }
  }

  if (!verified) {
    return;
  }

  await User.updateOne(
    { _id: verified.sub, tokenVersion: verified.tv },
    { $inc: { tokenVersion: 1 } },
  );
}

const GENERIC_FORGOT_PASSWORD_MESSAGE =
  "If an account exists for this email, a verification code has been sent.";

export async function requestPasswordReset(
  input: ForgotPasswordBody,
): Promise<ForgotPasswordResult> {
  const userDoc = await User.findOne({
    email: input.email,
    isActive: true,
    isEmailVerified: true,
  });

  if (!userDoc) {
    return {
      emailAccepted: true,
      message: GENERIC_FORGOT_PASSWORD_MESSAGE,
      expiresInMinutes: env.OTP_EXPIRY_MINUTES,
      resendCooldownSeconds: env.OTP_RESEND_COOLDOWN_SECONDS,
    };
  }

  const issued = await issueOtpChallenge({
    email: userDoc.email,
    purpose: "password_reset",
    userId: userDoc._id,
    enforceCooldown: false,
  });

  if (!issued.throttledByCooldown && issued.otp) {
    try {
      await sendPasswordResetOtpEmail({
        toEmail: userDoc.email,
        fullName: userDoc.fullName,
        otp: issued.otp,
        expiryMinutes: issued.expiresInMinutes,
      });
    } catch (error) {
      await rollbackUnsentOtpChallenge(issued.challengeId);
      throw error;
    }
  }

  return {
    emailAccepted: true,
    message: GENERIC_FORGOT_PASSWORD_MESSAGE,
    expiresInMinutes: issued.expiresInMinutes,
    resendCooldownSeconds: issued.resendCooldownSeconds,
  };
}

export async function verifyPasswordResetOtp(
  input: VerifyResetOtpBody,
): Promise<VerifyResetOtpResult> {
  const userDoc = await User.findOne({
    email: input.email,
    isActive: true,
    isEmailVerified: true,
  });

  if (!userDoc) {
    throw new ApiError(400, "Verification code is invalid or has expired.");
  }

  await verifyAndConsumeOtpChallenge({
    email: userDoc.email,
    purpose: "password_reset",
    otp: input.otp,
  });

  const { rawToken, tokenHash } = generateResetToken();
  userDoc.passwordResetTokenHash = tokenHash;
  userDoc.passwordResetExpiresAt = new Date(
    Date.now() + RESET_AUTHORIZATION_TTL_MINUTES * 60 * 1000,
  );
  await userDoc.save();

  return {
    verified: true,
    email: userDoc.email,
    resetAuthToken: rawToken,
  };
}

export async function resetPasswordWithAuthorization(
  input: ResetPasswordBody,
  rawResetAuthToken: string | undefined,
): Promise<SafeUser> {
  if (!rawResetAuthToken || rawResetAuthToken.trim().length < 32) {
    throw new ApiError(
      401,
      "Password reset authorization is missing or expired. Please verify your email code again.",
    );
  }

  const tokenHash = hashResetToken(rawResetAuthToken.trim());

  const userDoc = await User.findOne({
    email: input.email,
    passwordResetTokenHash: tokenHash,
    passwordResetExpiresAt: { $gt: new Date() },
    isActive: true,
    isEmailVerified: true,
  }).select("+passwordResetTokenHash +passwordResetExpiresAt");

  if (!userDoc) {
    throw new ApiError(
      400,
      "Password reset authorization is invalid or has expired. Please request a new code.",
    );
  }

  userDoc.passwordHash = await hashPassword(input.password);
  userDoc.passwordResetTokenHash = null;
  userDoc.passwordResetExpiresAt = null;
  userDoc.tokenVersion += 1;
  await userDoc.save();

  await invalidateActiveOtpChallenges(userDoc.email, "password_reset");

  return toSafeUser(userDoc);
}
