import type { Request, Response } from "express";
import type { ValidatedRequestData } from "../middleware/validateRequest";
import {
  createCustomerAddress,
  deleteCustomerAddress,
  listCustomerAddresses,
  updateCustomerAddress,
} from "../services/address.service";
import { ApiError } from "../utils/ApiError";
import { createApiResponse } from "../utils/ApiResponse";
import { asyncHandler } from "../utils/asyncHandler";
import type {
  AddressIdParams,
  CreateAddressBody,
  UpdateAddressBody,
} from "../validators/address.validator";

function getAuthenticatedCustomerId(req: Request): string {
  if (!req.user) {
    throw new ApiError(401, "Authentication required. Please log in.");
  }
  return req.user.id;
}

export const listAddressesHandler = asyncHandler(async (req: Request, res: Response) => {
  const userId = getAuthenticatedCustomerId(req);
  const addresses = await listCustomerAddresses(userId);

  res.status(200).json(
    createApiResponse("Customer delivery addresses fetched successfully.", {
      addresses,
    }),
  );
});

export const createAddressHandler = asyncHandler(async (req: Request, res: Response) => {
  const userId = getAuthenticatedCustomerId(req);
  const { body } = res.locals.validated as ValidatedRequestData<CreateAddressBody>;
  const address = await createCustomerAddress(userId, body);

  res.status(201).json(
    createApiResponse("Delivery address saved successfully.", {
      address,
    }),
  );
});

export const updateAddressHandler = asyncHandler(async (req: Request, res: Response) => {
  const userId = getAuthenticatedCustomerId(req);
  const { params, body } = res.locals.validated as ValidatedRequestData<
    UpdateAddressBody,
    undefined,
    AddressIdParams
  >;
  const address = await updateCustomerAddress(userId, params.addressId, body);

  res.status(200).json(
    createApiResponse("Delivery address updated successfully.", {
      address,
    }),
  );
});

export const deleteAddressHandler = asyncHandler(async (req: Request, res: Response) => {
  const userId = getAuthenticatedCustomerId(req);
  const { params } = res.locals.validated as ValidatedRequestData<
    undefined,
    undefined,
    AddressIdParams
  >;
  const result = await deleteCustomerAddress(userId, params.addressId);

  res.status(200).json(
    createApiResponse("Delivery address deleted successfully.", result),
  );
});
