import { NextFunction, Request, Response } from "express";
import mongoose from "mongoose";
import { ZodError } from "zod";
import { env } from "../config/env";
import { ApiError } from "../utils/ApiError";

interface MongoDuplicateKeyError {
  code?: number;
  keyValue?: Record<string, unknown>;
}

export function notFoundHandler(req: Request, _res: Response, next: NextFunction): void {
  next(new ApiError(404, `Route not found: ${req.method} ${req.originalUrl}`));
}

export function errorHandler(
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction,
): void {
  if (err instanceof ZodError) {
    const errors = err.issues.map((issue) => ({
      field: issue.path.join(".") || "request",
      message: issue.message,
    }));

    res.status(400).json({
      success: false,
      message: "Validation failed",
      errors,
    });
    return;
  }

  if (err instanceof ApiError) {
    res.status(err.statusCode).json({
      success: false,
      message: err.message,
      ...(err.errors ? { errors: err.errors } : {}),
    });
    return;
  }

  if (err instanceof mongoose.Error.CastError) {
    res.status(400).json({
      success: false,
      message: `Invalid ${err.path} value`,
      errors: [
        {
          field: err.path || "id",
          message: `Invalid identifier format for ${err.path || "field"}`,
        },
      ],
    });
    return;
  }

  if (err instanceof mongoose.Error.ValidationError) {
    const errors = Object.values(err.errors).map((issue) => ({
      field: issue.path,
      message: issue.message,
    }));

    res.status(400).json({
      success: false,
      message: "Database validation failed",
      errors,
    });
    return;
  }

  if (
    typeof err === "object" &&
    err !== null &&
    "code" in err &&
    (err as MongoDuplicateKeyError).code === 11000
  ) {
    const dupErr = err as MongoDuplicateKeyError;
    const fields = Object.keys(dupErr.keyValue ?? {});
    const errors = fields.map((field) => ({
      field,
      message: `Duplicate value for ${field}`,
    }));

    res.status(409).json({
      success: false,
      message: fields.length > 0 ? `Duplicate value for ${fields.join(", ")}` : "Duplicate resource",
      ...(errors.length > 0 ? { errors } : {}),
    });
    return;
  }

  const message =
    err instanceof Error && env.NODE_ENV !== "production"
      ? err.message
      : "Internal server error";

  if (env.NODE_ENV !== "production") {
    console.error("Unhandled error:", err);
  }

  res.status(500).json({
    success: false,
    message,
  });
}
