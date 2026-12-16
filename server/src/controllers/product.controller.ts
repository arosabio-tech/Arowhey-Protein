import { Request, Response } from "express";
import { ValidatedRequestData } from "../middleware/validateRequest";
import {
  getPublishedProductBySlug,
  getPublishedProductVariantsBySlug,
  listPublishedProducts,
} from "../services/product.service";
import { createApiResponse } from "../utils/ApiResponse";
import { asyncHandler } from "../utils/asyncHandler";
import {
  ListProductsQuery,
  ListProductVariantsQuery,
  ProductSlugParams,
} from "../validators/product.validator";

export const getProducts = asyncHandler(async (_req: Request, res: Response) => {
  const { query } = res.locals.validated as ValidatedRequestData<
    unknown,
    ListProductsQuery,
    unknown
  >;

  const result = await listPublishedProducts(query);
  res.status(200).json(createApiResponse("Products retrieved successfully", result));
});

export const getProductBySlug = asyncHandler(async (_req: Request, res: Response) => {
  const { params } = res.locals.validated as ValidatedRequestData<
    unknown,
    unknown,
    ProductSlugParams
  >;

  const product = await getPublishedProductBySlug(params.slug);
  res.status(200).json(createApiResponse("Product retrieved successfully", product));
});

export const getProductVariantsBySlug = asyncHandler(async (_req: Request, res: Response) => {
  const { params, query } = res.locals.validated as ValidatedRequestData<
    unknown,
    ListProductVariantsQuery,
    ProductSlugParams
  >;

  const result = await getPublishedProductVariantsBySlug(params.slug, query);
  res.status(200).json(createApiResponse("Product variants retrieved successfully", result));
});
