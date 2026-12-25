import { Router } from "express";
import { validateCheckoutHandler } from "../controllers/checkout.controller";
import {
  authenticate,
  csrfOriginGuard,
  requireRole,
} from "../middleware/auth";
import { validateRequest } from "../middleware/validateRequest";
import { validateCheckoutBodySchema } from "../validators/checkout.validator";

const checkoutRouter = Router();

checkoutRouter.post(
  "/validate",
  authenticate,
  requireRole("customer"),
  csrfOriginGuard,
  validateRequest({ body: validateCheckoutBodySchema }),
  validateCheckoutHandler,
);

export { checkoutRouter };
