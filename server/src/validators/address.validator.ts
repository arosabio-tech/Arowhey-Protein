import { z } from "zod";

const OBJECT_ID_REGEX = /^[0-9a-fA-F]{24}$/;
const INDIAN_MOBILE_REGEX = /^[6-9]\d{9}$/;
const INDIAN_PIN_REGEX = /^[1-9][0-9]{5}$/;

export const addressIdParamsSchema = z
  .object({
    addressId: z.string().regex(OBJECT_ID_REGEX, "Invalid address identifier"),
  })
  .strict();

const optionalLandmarkSchema = z
  .string()
  .trim()
  .max(150, "Landmark cannot exceed 150 characters")
  .optional()
  .transform((value) => (value && value.length > 0 ? value : undefined));

export const createAddressBodySchema = z
  .object({
    fullName: z
      .string()
      .trim()
      .min(2, "Full name must be at least 2 characters")
      .max(100, "Full name cannot exceed 100 characters"),
    mobileNumber: z
      .string()
      .trim()
      .regex(INDIAN_MOBILE_REGEX, "Please provide a valid 10-digit Indian mobile number"),
    houseFlatBuilding: z
      .string()
      .trim()
      .min(2, "House / Flat / Building is required")
      .max(150, "House / Flat / Building cannot exceed 150 characters"),
    streetAreaLocality: z
      .string()
      .trim()
      .min(2, "Street / Area / Locality is required")
      .max(180, "Street / Area / Locality cannot exceed 180 characters"),
    landmark: optionalLandmarkSchema,
    city: z
      .string()
      .trim()
      .min(2, "City is required")
      .max(100, "City cannot exceed 100 characters"),
    state: z
      .string()
      .trim()
      .min(2, "State is required")
      .max(100, "State cannot exceed 100 characters"),
    pinCode: z
      .string()
      .trim()
      .regex(INDIAN_PIN_REGEX, "Please provide a valid 6-digit Indian PIN code"),
    isDefault: z.boolean().optional().default(false),
  })
  .strict();

export const updateAddressBodySchema = z
  .object({
    fullName: z
      .string()
      .trim()
      .min(2, "Full name must be at least 2 characters")
      .max(100, "Full name cannot exceed 100 characters")
      .optional(),
    mobileNumber: z
      .string()
      .trim()
      .regex(INDIAN_MOBILE_REGEX, "Please provide a valid 10-digit Indian mobile number")
      .optional(),
    houseFlatBuilding: z
      .string()
      .trim()
      .min(2, "House / Flat / Building is required")
      .max(150, "House / Flat / Building cannot exceed 150 characters")
      .optional(),
    streetAreaLocality: z
      .string()
      .trim()
      .min(2, "Street / Area / Locality is required")
      .max(180, "Street / Area / Locality cannot exceed 180 characters")
      .optional(),
    landmark: optionalLandmarkSchema,
    city: z
      .string()
      .trim()
      .min(2, "City is required")
      .max(100, "City cannot exceed 100 characters")
      .optional(),
    state: z
      .string()
      .trim()
      .min(2, "State is required")
      .max(100, "State cannot exceed 100 characters")
      .optional(),
    pinCode: z
      .string()
      .trim()
      .regex(INDIAN_PIN_REGEX, "Please provide a valid 6-digit Indian PIN code")
      .optional(),
    isDefault: z.boolean().optional(),
  })
  .strict()
  .refine((data) => Object.keys(data).length > 0, {
    message: "Provide at least one field to update",
  });

export type AddressIdParams = z.infer<typeof addressIdParamsSchema>;
export type CreateAddressBody = z.infer<typeof createAddressBodySchema>;
export type UpdateAddressBody = z.infer<typeof updateAddressBodySchema>;
