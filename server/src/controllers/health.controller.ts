import { Request, Response } from "express";
import {
  getHealthStatus,
  getLivenessStatus,
  getReadinessStatus,
} from "../services/health.service";
import { createApiResponse } from "../utils/ApiResponse";
import { asyncHandler } from "../utils/asyncHandler";

export function livenessCheck(_req: Request, res: Response): void {
  const liveness = getLivenessStatus();
  res.status(200).json(createApiResponse("Service is alive", liveness));
}

export const readinessCheck = asyncHandler(async (_req: Request, res: Response) => {
  const readiness = await getReadinessStatus();
  if (!readiness.database.ready) {
    res.status(503).json({
      success: false,
      message: "Service is not ready: database unavailable",
      data: readiness,
    });
    return;
  }

  res.status(200).json(createApiResponse("Service is ready", readiness));
});

export const healthCheck = asyncHandler(async (_req: Request, res: Response) => {
  const { ready, ...health } = await getHealthStatus();
  if (!ready) {
    res.status(503).json({
      success: false,
      message: "Service degraded: database unavailable",
      data: health,
    });
    return;
  }

  res.status(200).json(createApiResponse("Service is healthy", health));
});
