import { Router } from "express";
import {
  getProductBySlug,
  getProducts,
  getProductVariantsBySlug,
} from "../controllers/product.controller";
import { validateRequest } from "../middleware/validateRequest";
import {
  listProductsQuerySchema,
  listProductVariantsQuerySchema,
  productSlugParamsSchema,
} from "../validators/product.validator";

const productRouter = Router();

productRouter.get(
  "/",
  validateRequest({ query: listProductsQuerySchema }),
  getProducts,
);

productRouter.get(
  "/:slug",
  validateRequest({ params: productSlugParamsSchema }),
  getProductBySlug,
);

productRouter.get(
  "/:slug/variants",
  validateRequest({
    params: productSlugParamsSchema,
    query: listProductVariantsQuerySchema,
  }),
  getProductVariantsBySlug,
);

export { productRouter };
