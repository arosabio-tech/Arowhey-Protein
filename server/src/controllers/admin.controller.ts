import type { Request, Response } from "express";
import { buildAdminDashboardOverview } from "../services/admin.service";
import { ApiError } from "../utils/ApiError";
import { createApiResponse } from "../utils/ApiResponse";
import { asyncHandler } from "../utils/asyncHandler";

export const getAdminSessionHandler = asyncHandler(
  async (req: Request, res: Response) => {
    if (!req.user) {
      throw new ApiError(401, "Authentication required. Please log in.");
    }

    res.status(200).json(
      createApiResponse("Admin session verified successfully.", {
        user: req.user,
      }),
    );
  },
);

export const getAdminDashboardHandler = asyncHandler(
  async (req: Request, res: Response) => {
    if (!req.user) {
      throw new ApiError(401, "Authentication required. Please log in.");
    }

    const overview = buildAdminDashboardOverview(req.user);

    res.status(200).json(
      createApiResponse("Admin dashboard workspace loaded successfully.", overview),
    );
  },
);
