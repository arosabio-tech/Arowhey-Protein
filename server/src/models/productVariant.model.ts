import { Document, Model, Schema, Types, model, models } from "mongoose";
import { Measurement, ProductImage } from "./product.model";

export type PendingOrConfirmedStatus = "pending_confirmation" | "confirmed";
export type AvailabilityStatus = "pending_confirmation" | "in_stock" | "out_of_stock";

export interface PackagingInfo {
  sachetCount: number;
  sachetWeightGrams: number;
  description: string;
}

export interface IProductVariant {
  productId: Types.ObjectId;
  flavour: string;
  slug: string;
  sku: string | null;
  skuStatus: PendingOrConfirmedStatus;
  netWeight: Measurement;
  packaging: PackagingInfo;
  mrp: number;
  currency: string;
  sellingPrice: number | null;
  discountedPrice: number | null;
  pricingStatus: PendingOrConfirmedStatus;
  stockQuantity: number | null;
  availabilityStatus: AvailabilityStatus;
  images: ProductImage[];
  isActive: boolean;
  sortOrder: number;
}

export interface ProductVariantDocument extends IProductVariant, Document {
  createdAt: Date;
  updatedAt: Date;
}

const variantWeightSchema = new Schema<Measurement>(
  {
    value: {
      type: Number,
      required: [true, "Net weight value is required"],
      gt: [0, "Net weight must be greater than 0"],
    },
    unit: {
      type: String,
      required: [true, "Net weight unit is required"],
      trim: true,
    },
  },
  { _id: false },
);

const packagingSchema = new Schema<PackagingInfo>(
  {
    sachetCount: {
      type: Number,
      required: [true, "Sachet count is required"],
      min: [1, "Sachet count must be at least 1"],
      validate: {
        validator: Number.isInteger,
        message: "Sachet count must be an integer",
      },
    },
    sachetWeightGrams: {
      type: Number,
      required: [true, "Individual sachet weight is required"],
      gt: [0, "Individual sachet weight must be greater than 0"],
    },
    description: {
      type: String,
      required: [true, "Packaging description is required"],
      trim: true,
    },
  },
  { _id: false },
);

const variantImageSchema = new Schema<ProductImage>(
  {
    url: {
      type: String,
      required: [true, "Image URL is required"],
      trim: true,
    },
    alt: {
      type: String,
      required: [true, "Image alt text is required"],
      trim: true,
    },
    publicId: {
      type: String,
      trim: true,
    },
    assetType: {
      type: String,
      trim: true,
    },
    isPrimary: {
      type: Boolean,
      default: false,
    },
  },
  { _id: false },
);

const productVariantSchema = new Schema<ProductVariantDocument>(
  {
    productId: {
      type: Schema.Types.ObjectId,
      ref: "Product",
      required: [true, "Parent product reference is required"],
    },
    flavour: {
      type: String,
      required: [true, "Flavour is required"],
      trim: true,
      minlength: [2, "Flavour must be at least 2 characters"],
      maxlength: [100, "Flavour cannot exceed 100 characters"],
    },
    slug: {
      type: String,
      required: [true, "Variant slug is required"],
      trim: true,
      lowercase: true,
      match: [/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Variant slug must contain lowercase alphanumeric words separated by hyphens"],
    },
    sku: {
      type: String,
      trim: true,
      uppercase: true,
      default: null,
      validate: {
        validator: (val: string | null) => val === null || val.length >= 3,
        message: "SKU must be at least 3 characters when provided",
      },
    },
    skuStatus: {
      type: String,
      enum: ["pending_confirmation", "confirmed"],
      default: "pending_confirmation",
    },
    netWeight: {
      type: variantWeightSchema,
      required: [true, "Net weight is required"],
    },
    packaging: {
      type: packagingSchema,
      required: [true, "Packaging details are required"],
    },
    mrp: {
      type: Number,
      required: [true, "MRP is required"],
      gt: [0, "MRP must be greater than 0"],
    },
    currency: {
      type: String,
      default: "INR",
      uppercase: true,
      trim: true,
    },
    sellingPrice: {
      type: Number,
      default: null,
      validate: {
        validator(this: unknown, val: number | null) {
          if (val === null || val === undefined) {
            return true;
          }
          const ctx = this as {
            mrp?: number;
            getUpdate?: () => Record<string, unknown> | null;
          };
          const update = ctx.getUpdate?.();
          const setUpdate = (update?.$set as Record<string, unknown> | undefined) ?? update;
          const mrp = typeof ctx.mrp === "number" ? ctx.mrp : (setUpdate?.mrp as number | undefined);
          if (typeof mrp === "number") {
            return val > 0 && val <= mrp;
          }
          return val > 0;
        },
        message: "Selling price must be greater than 0 and cannot exceed MRP",
      },
    },
    discountedPrice: {
      type: Number,
      default: null,
      validate: {
        validator(this: unknown, val: number | null) {
          if (val === null || val === undefined) {
            return true;
          }
          const ctx = this as {
            mrp?: number;
            sellingPrice?: number | null;
            getUpdate?: () => Record<string, unknown> | null;
          };
          const update = ctx.getUpdate?.();
          const setUpdate = (update?.$set as Record<string, unknown> | undefined) ?? update;
          const mrp = typeof ctx.mrp === "number" ? ctx.mrp : (setUpdate?.mrp as number | undefined);
          const sellingPrice =
            ctx.sellingPrice !== undefined
              ? ctx.sellingPrice
              : (setUpdate?.sellingPrice as number | null | undefined);

          if (val <= 0) {
            return false;
          }
          if (typeof mrp === "number" && val > mrp) {
            return false;
          }
          if (typeof sellingPrice === "number" && val > sellingPrice) {
            return false;
          }
          return true;
        },
        message: "Discounted price must be greater than 0 and cannot exceed selling price or MRP",
      },
    },
    pricingStatus: {
      type: String,
      enum: ["pending_confirmation", "confirmed"],
      default: "pending_confirmation",
    },
    stockQuantity: {
      type: Number,
      default: null,
      validate: {
        validator: (val: number | null) =>
          val === null || val === undefined || (Number.isInteger(val) && val >= 0),
        message: "Stock quantity must be a non-negative integer when provided",
      },
    },
    availabilityStatus: {
      type: String,
      enum: ["pending_confirmation", "in_stock", "out_of_stock"],
      default: "pending_confirmation",
    },
    images: {
      type: [variantImageSchema],
      default: [],
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    sortOrder: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true,
    versionKey: false,
  },
);

productVariantSchema.index({ productId: 1, slug: 1 }, { unique: true });
productVariantSchema.index({ productId: 1, flavour: 1 }, { unique: true });
productVariantSchema.index({ productId: 1, isActive: 1, sortOrder: 1 });
productVariantSchema.index(
  { sku: 1 },
  {
    unique: true,
    partialFilterExpression: { sku: { $type: "string" } },
  },
);

export const ProductVariant: Model<ProductVariantDocument> =
  (models.ProductVariant as Model<ProductVariantDocument> | undefined) ??
  model<ProductVariantDocument>("ProductVariant", productVariantSchema);
