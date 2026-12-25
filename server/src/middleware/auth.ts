import type { NextFunction, Request, Response } from "express";
import { env } from "../config/env";
import { User, type SafeUser, type UserRole, toSafeUser } from "../models/user.model";
import { ApiError } from "../utils/ApiError";
import { ACCESS_COOKIE_NAME, verifyAccessToken } from "../utils/auth";

export type AuthenticatedUser = SafeUser;

declare module "express-serve-static-core" {
  interface Request {
    user?: AuthenticatedUser;
  }
}

function getAllowedOrigins(): Set<string> {
  const origins = env.CORS_ORIGIN.split(",")
    .map((item) => item.trim())
    .filter(Boolean);
  if (env.FRONTEND_URL) {
    origins.push(env.FRONTEND_URL.trim());
  }
  return new Set(origins);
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

  const secFetchSite = req.headers["sec-fetch-site"];
  if (secFetchSite === "cross-site") {
    next(new ApiError(403, "Cross-site state-changing requests are not permitted."));
    return;
  }

  const allowedOrigins = getAllowedOrigins();
  const origin = req.headers.origin;
  if (typeof origin === "string" && origin.length > 0) {
    if (!allowedOrigins.has(origin)) {
      next(new ApiError(403, "Request origin is not permitted."));
      return;
    }
    next();
    return;
  }

  const referer = req.headers.referer;
  if (typeof referer === "string" && referer.length > 0) {
    try {
      const refererOrigin = new URL(referer).origin;
      if (!allowedOrigins.has(refererOrigin)) {
        next(new ApiError(403, "Request referer origin is not permitted."));
        return;
      }
    } catch {
      next(new ApiError(403, "Invalid request referer."));
      return;
    }
  }

  next();
}
