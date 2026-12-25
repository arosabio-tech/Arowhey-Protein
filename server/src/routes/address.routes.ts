import { Router } from "express";
import {
  createAddressHandler,
  deleteAddressHandler,
  listAddressesHandler,
  updateAddressHandler,
} from "../controllers/address.controller";
import {
  authenticate,
  csrfOriginGuard,
  requireRole,
} from "../middleware/auth";
import { validateRequest } from "../middleware/validateRequest";
import {
  addressIdParamsSchema,
  createAddressBodySchema,
  updateAddressBodySchema,
} from "../validators/address.validator";

const addressRouter = Router();

addressRouter.use(authenticate, requireRole("customer"));

addressRouter.get("/", listAddressesHandler);

addressRouter.post(
  "/",
  csrfOriginGuard,
  validateRequest({ body: createAddressBodySchema }),
  createAddressHandler,
);

addressRouter.patch(
  "/:addressId",
  csrfOriginGuard,
  validateRequest({
    params: addressIdParamsSchema,
    body: updateAddressBodySchema,
  }),
  updateAddressHandler,
);

addressRouter.delete(
  "/:addressId",
  csrfOriginGuard,
  validateRequest({ params: addressIdParamsSchema }),
  deleteAddressHandler,
);

export { addressRouter };
