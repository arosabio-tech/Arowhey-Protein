import type { NextFunction, Request, Response } from "express";
import { env } from "../config/env";
import { User, type SafeUser, type UserRole, toSafeUser } from "../models/user.model";
import { ApiError } from "../utils/ApiError";
import { ACCESS_COOKIE_NAME, verifyAccessToken } from "../utils/auth";
import { normalizeOrigin, parseAllowedOrigins } from "../utils/origins";

export type AuthenticatedUser = SafeUser;

declare module "express-serve-static-core" {
  interface Request {
    user?: AuthenticatedUser;
  }
}

export function getAllowedOrigins(): Set<string> {
  return new Set(parseAllowedOrigins(env.CORS_ORIGIN, env.FRONTEND_URL));
}

export async function authenticate(
  req: Request,
  _res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const token = req.cookies?.[ACCESS_COOKIE_NAME];

    if (typeof token !== "string" || token.trim().length === 0) {
      throw new ApiError(401, "Authentication required. Please log in.");
    }

    let verified;
    try {
      verified = verifyAccessToken(token);
    } catch {
      throw new ApiError(401, "Session is invalid or expired. Please log in again.");
    }

    const user = await User.findById(verified.sub);
    if (
      !user ||
      !user.isActive ||
      !user.isEmailVerified ||
      user.tokenVersion !== verified.tv
    ) {
      throw new ApiError(401, "Authenticated account is unavailable or session has been revoked.");
    }

    req.user = toSafeUser(user);
    next();
  } catch (error) {
    next(error);
  }
}

export function requireRole(...allowedRoles: UserRole[]) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    if (!req.user) {
      next(new ApiError(401, "Authentication required. Please log in."));
      return;
    }

    if (!allowedRoles.includes(req.user.role)) {
      next(new ApiError(403, "You do not have permission to access this resource."));
      return;
    }

    next();
  };
}

export function csrfOriginGuard(
  req: Request,
  _res: Response,
  next: NextFunction,
): void {
  const safeMethods = new Set(["GET", "HEAD", "OPTIONS"]);
  if (safeMethods.has(req.method.toUpperCase())) {
    next();
    return;
  }

  const allowedOrigins = getAllowedOrigins();
  const origin = req.headers.origin;
  if (typeof origin === "string" && origin.trim().length > 0) {
    const normalizedOrigin = normalizeOrigin(origin);
    if (!normalizedOrigin || !allowedOrigins.has(normalizedOrigin)) {
      next(new ApiError(403, "Request origin is not permitted."));
      return;
    }
    next();
    return;
  }

  const referer = req.headers.referer;
  if (typeof referer === "string" && referer.trim().length > 0) {
    const refererOrigin = normalizeOrigin(referer);
    if (!refererOrigin) {
      next(new ApiError(403, "Invalid request referer."));
      return;
    }
    if (!allowedOrigins.has(refererOrigin)) {
      next(new ApiError(403, "Request referer origin is not permitted."));
      return;
    }
    next();
    return;
  }

  next(
    new ApiError(
      403,
      "Origin or Referer header is required for state-changing requests.",
    ),
  );
}
