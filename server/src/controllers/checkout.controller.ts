import type { Request, Response } from "express";
import type { ValidatedRequestData } from "../middleware/validateRequest";
import { validateCustomerCheckout } from "../services/checkout.service";
import { ApiError } from "../utils/ApiError";
import { createApiResponse } from "../utils/ApiResponse";
import { asyncHandler } from "../utils/asyncHandler";
import type { ValidateCheckoutBody } from "../validators/checkout.validator";

export const validateCheckoutHandler = asyncHandler(
  async (req: Request, res: Response) => {
    if (!req.user) {
      throw new ApiError(401, "Authentication required. Please log in.");
    }

    const { body } = res.locals.validated as ValidatedRequestData<ValidateCheckoutBody>;
    const summary = await validateCustomerCheckout(req.user.id, body);

    res.status(200).json(
      createApiResponse("Checkout details validated successfully.", summary),
    );
  },
);
