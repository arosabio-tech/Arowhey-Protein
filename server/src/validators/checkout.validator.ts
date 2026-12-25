import { z } from "zod";

const OBJECT_ID_REGEX = /^[0-9a-fA-F]{24}$/;

export const checkoutItemInputSchema = z
  .object({
    variantId: z.string().regex(OBJECT_ID_REGEX, "Invalid variant identifier"),
    quantity: z
      .number()
      .int("Quantity must be a whole number")
      .min(1, "Quantity must be at least 1")
      .max(10, "Maximum 10 packs per flavour per checkout"),
  })
  .strict();

export const validateCheckoutBodySchema = z
  .object({
    addressId: z.string().regex(OBJECT_ID_REGEX, "Invalid delivery address identifier"),
    items: z
      .array(checkoutItemInputSchema)
      .min(1, "Select at least one product variant before checkout")
      .max(20, "Too many line items in checkout request"),
  })
  .strict();

export type ValidateCheckoutBody = z.infer<typeof validateCheckoutBodySchema>;
