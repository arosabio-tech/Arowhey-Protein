import { z } from "zod";

const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export const productSlugParamsSchema = z.object({
  slug: z
    .string()
    .trim()
    .min(1, "Product slug is required")
    .max(160, "Product slug is too long")
    .regex(slugPattern, "Product slug must be lowercase alphanumeric words separated by hyphens"),
});

export const listProductsQuerySchema = z.object({
  page: z.coerce.number().int().min(1, "Page must be at least 1").default(1),
  limit: z.coerce
    .number()
    .int()
    .min(1, "Limit must be at least 1")
    .max(50, "Limit cannot exceed 50")
    .default(10),
  category: z.string().trim().min(1).max(120).optional(),
  brand: z.string().trim().min(1).max(120).optional(),
  search: z.string().trim().min(1).max(120).optional(),
  sort: z.enum(["newest", "oldest", "name_asc", "name_desc"]).default("newest"),
});

export const listProductVariantsQuerySchema = z.object({
  availability: z.enum(["pending_confirmation", "in_stock", "out_of_stock"]).optional(),
  flavour: z.string().trim().min(1).max(100).optional(),
});

export type ProductSlugParams = z.infer<typeof productSlugParamsSchema>;
export type ListProductsQuery = z.infer<typeof listProductsQuerySchema>;
export type ListProductVariantsQuery = z.infer<typeof listProductVariantsQuerySchema>;
