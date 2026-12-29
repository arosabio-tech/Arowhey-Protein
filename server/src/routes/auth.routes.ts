import { Router } from "express";
import {
  adminLoginHandler,
  adminRefreshHandler,
  forgotPasswordHandler,
  loginHandler,
  logoutHandler,
  meHandler,
  refreshHandler,
  registerHandler,
  resendRegistrationOtpHandler,
  resetPasswordHandler,
  verifyRegistrationOtpHandler,
  verifyResetOtpHandler,
} from "../controllers/auth.controller";
import { authenticate, csrfOriginGuard } from "../middleware/auth";
import { authRateLimiter, otpEmailRateLimiter } from "../middleware/rateLimiter";
import { validateRequest } from "../middleware/validateRequest";
import {
  forgotPasswordBodySchema,
  loginBodySchema,
  registerBodySchema,
  resendRegistrationOtpBodySchema,
  resetPasswordBodySchema,
  verifyRegistrationOtpBodySchema,
  verifyResetOtpBodySchema,
} from "../validators/auth.validator";

const authRouter = Router();

authRouter.post(
  "/register",
  authRateLimiter,
  otpEmailRateLimiter,
  csrfOriginGuard,
  validateRequest({ body: registerBodySchema }),
  registerHandler,
);

authRouter.post(
  "/verify-registration-otp",
  authRateLimiter,
  otpEmailRateLimiter,
  csrfOriginGuard,
  validateRequest({ body: verifyRegistrationOtpBodySchema }),
  verifyRegistrationOtpHandler,
);

authRouter.post(
  "/resend-registration-otp",
  authRateLimiter,
  otpEmailRateLimiter,
  csrfOriginGuard,
  validateRequest({ body: resendRegistrationOtpBodySchema }),
  resendRegistrationOtpHandler,
);

authRouter.post(
  "/login",
  authRateLimiter,
  csrfOriginGuard,
  validateRequest({ body: loginBodySchema }),
  loginHandler,
);

authRouter.post("/logout", csrfOriginGuard, logoutHandler);

authRouter.post("/refresh", authRateLimiter, csrfOriginGuard, refreshHandler);

authRouter.post(
  "/admin/login",
  authRateLimiter,
  csrfOriginGuard,
  validateRequest({ body: loginBodySchema }),
  adminLoginHandler,
);

authRouter.post("/admin/logout", csrfOriginGuard, logoutHandler);

authRouter.post(
  "/admin/refresh",
  authRateLimiter,
  csrfOriginGuard,
  adminRefreshHandler,
);

authRouter.get("/me", authenticate, meHandler);

authRouter.post(
  "/forgot-password",
  authRateLimiter,
  otpEmailRateLimiter,
  csrfOriginGuard,
  validateRequest({ body: forgotPasswordBodySchema }),
  forgotPasswordHandler,
);

authRouter.post(
  "/verify-reset-otp",
  authRateLimiter,
  otpEmailRateLimiter,
  csrfOriginGuard,
  validateRequest({ body: verifyResetOtpBodySchema }),
  verifyResetOtpHandler,
);

authRouter.post(
  "/reset-password",
  authRateLimiter,
  csrfOriginGuard,
  validateRequest({ body: resetPasswordBodySchema }),
  resetPasswordHandler,
);

export { authRouter };
