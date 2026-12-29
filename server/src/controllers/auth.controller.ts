import type { Request, Response } from "express";
import type { ValidatedRequestData } from "../middleware/validateRequest";
import {
  loginAdmin,
  loginCustomer,
  refreshAdminSession,
  refreshCustomerSession,
  registerCustomer,
  requestPasswordReset,
  resendRegistrationOtp,
  resetPasswordWithAuthorization,
  revokeUserSessionByTokens,
  verifyPasswordResetOtp,
  verifyRegistrationOtp,
} from "../services/auth.service";
import { ApiError } from "../utils/ApiError";
import { createApiResponse } from "../utils/ApiResponse";
import { asyncHandler } from "../utils/asyncHandler";
import {
  ACCESS_COOKIE_NAME,
  REFRESH_COOKIE_NAME,
  RESET_AUTH_COOKIE_NAME,
  clearAuthCookies,
  clearResetAuthCookie,
  setAuthCookies,
  setResetAuthCookie,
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

export const registerHandler = asyncHandler(async (_req: Request, res: Response) => {
  const { body } = res.locals.validated as ValidatedRequestData<RegisterBody>;
  const challenge = await registerCustomer(body);

  res.status(201).json(
    createApiResponse(
      "Verification code sent to your email address.",
      challenge,
    ),
  );
});

export const verifyRegistrationOtpHandler = asyncHandler(
  async (_req: Request, res: Response) => {
    const { body } = res.locals
      .validated as ValidatedRequestData<VerifyRegistrationOtpBody>;
    const { user, accessToken, refreshToken } = await verifyRegistrationOtp(body);

    setAuthCookies(res, accessToken, refreshToken);

    res.status(200).json(
      createApiResponse("Email verified and customer account activated.", {
        user,
      }),
    );
  },
);

export const resendRegistrationOtpHandler = asyncHandler(
  async (_req: Request, res: Response) => {
    const { body } = res.locals
      .validated as ValidatedRequestData<ResendRegistrationOtpBody>;
    const result = await resendRegistrationOtp(body);

    res.status(200).json(
      createApiResponse(
        "A new verification code has been sent to your email address.",
        result,
      ),
    );
  },
);

export const loginHandler = asyncHandler(async (_req: Request, res: Response) => {
  const { body } = res.locals.validated as ValidatedRequestData<LoginBody>;
  const { user, accessToken, refreshToken } = await loginCustomer(body);

  setAuthCookies(res, accessToken, refreshToken);

  res.status(200).json(
    createApiResponse("Logged in successfully.", {
      user,
    }),
  );
});

export const adminLoginHandler = asyncHandler(async (_req: Request, res: Response) => {
  const { body } = res.locals.validated as ValidatedRequestData<LoginBody>;
  const { user, accessToken, refreshToken } = await loginAdmin(body);

  setAuthCookies(res, accessToken, refreshToken);

  res.status(200).json(
    createApiResponse("Admin signed in successfully.", {
      user,
    }),
  );
});

export const logoutHandler = asyncHandler(async (req: Request, res: Response) => {
  const rawAccessToken =
    typeof req.cookies?.[ACCESS_COOKIE_NAME] === "string"
      ? req.cookies[ACCESS_COOKIE_NAME]
      : undefined;
  const rawRefreshToken =
    typeof req.cookies?.[REFRESH_COOKIE_NAME] === "string"
      ? req.cookies[REFRESH_COOKIE_NAME]
      : undefined;

  await revokeUserSessionByTokens(rawAccessToken, rawRefreshToken);
  clearAuthCookies(res);
  clearResetAuthCookie(res);

  res.status(200).json(
    createApiResponse("Logged out successfully.", {
      loggedOut: true,
    }),
  );
});

export const refreshHandler = asyncHandler(async (req: Request, res: Response) => {
  const rawRefreshToken =
    typeof req.cookies?.[REFRESH_COOKIE_NAME] === "string"
      ? req.cookies[REFRESH_COOKIE_NAME]
      : undefined;

  const { user, accessToken, refreshToken } =
    await refreshCustomerSession(rawRefreshToken);

  setAuthCookies(res, accessToken, refreshToken);

  res.status(200).json(
    createApiResponse("Session refreshed successfully.", {
      user,
    }),
  );
});

export const adminRefreshHandler = asyncHandler(async (req: Request, res: Response) => {
  const rawRefreshToken =
    typeof req.cookies?.[REFRESH_COOKIE_NAME] === "string"
      ? req.cookies[REFRESH_COOKIE_NAME]
      : undefined;

  const { user, accessToken, refreshToken } =
    await refreshAdminSession(rawRefreshToken);

  setAuthCookies(res, accessToken, refreshToken);

  res.status(200).json(
    createApiResponse("Admin session refreshed successfully.", {
      user,
    }),
  );
});

export const meHandler = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) {
    throw new ApiError(401, "Authentication required. Please log in.");
  }

  res.status(200).json(
    createApiResponse("Authenticated user fetched successfully.", {
      user: req.user,
    }),
  );
});

export const forgotPasswordHandler = asyncHandler(
  async (_req: Request, res: Response) => {
    const { body } = res.locals.validated as ValidatedRequestData<ForgotPasswordBody>;
    const result = await requestPasswordReset(body);

    res.status(200).json(
      createApiResponse(result.message, result),
    );
  },
);

export const verifyResetOtpHandler = asyncHandler(
  async (_req: Request, res: Response) => {
    const { body } = res.locals.validated as ValidatedRequestData<VerifyResetOtpBody>;
    const { email, resetAuthToken } = await verifyPasswordResetOtp(body);

    // Store single-use reset authorization strictly inside an HTTP-only cookie
    setResetAuthCookie(res, resetAuthToken);

    res.status(200).json(
      createApiResponse("Verification code confirmed. You may now set a new password.", {
        verified: true,
        email,
      }),
    );
  },
);

export const resetPasswordHandler = asyncHandler(
  async (req: Request, res: Response) => {
    const { body } = res.locals.validated as ValidatedRequestData<ResetPasswordBody>;
    const rawResetAuthToken =
      typeof req.cookies?.[RESET_AUTH_COOKIE_NAME] === "string"
        ? req.cookies[RESET_AUTH_COOKIE_NAME]
        : undefined;

    await resetPasswordWithAuthorization(body, rawResetAuthToken);

    clearAuthCookies(res);
    clearResetAuthCookie(res);

    res.status(200).json(
      createApiResponse(
        "Password has been updated. Please log in with your new password.",
        {
          passwordUpdated: true,
        },
      ),
    );
  },
);
