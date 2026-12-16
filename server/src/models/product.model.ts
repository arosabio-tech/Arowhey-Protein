import { Document, Model, Schema, model, models } from "mongoose";

export interface Measurement {
  value: number;
  unit: string;
}

export interface NutrientEntry {
  name: string;
  per100g: Measurement;
  perServing: Measurement;
}

export interface ProductBenefit {
  title: string;
  description: string;
}

export interface ProductImage {
  url: string;
  alt: string;
  publicId?: string;
  assetType?: string;
  isPrimary?: boolean;
}

export interface NutritionalInfo {
  servingSize: Measurement;
  rdaNote: string;
  macronutrients: NutrientEntry[];
  vitamins: NutrientEntry[];
  essentialMinerals: NutrientEntry[];
  otherComponents: NutrientEntry[];
}

export interface ProductIngredients {
  items: string[];
  additionalNote?: string;
}

export interface ServingRecommendations {
  recommendedUsage: string;
  servingSizeNote: string;
}

export interface AgeSuitability {
  suggestedWebsiteCategory: string;
  adultsGuidance: string;
  childrenGuidance: string;
  recoveryGuidance: string;
}

export interface CertificationsAndManufacturer {
  fssaiLicenseNumber: string;
  marketedBy: string;
  manufacturedBy: string;
  productType: string;
}

export interface ProductSeo {
  title?: string;
  description?: string;
  keywords: string[];
}

export interface IProduct {
  name: string;
  slug: string;
  brand: string;
  category: string;
  tagline?: string;
  description: string;
  productTypes: string[];
  features: string[];
  benefits: ProductBenefit[];
  nutritionalInfo: NutritionalInfo;
  ingredients: ProductIngredients;
  servingRecommendations: ServingRecommendations;
  ageSuitability: AgeSuitability;
  certificationsAndManufacturer: CertificationsAndManufacturer;
  preparationInstructions: string[];
  storageInstructions: string[];
  safetyInformation: string[];
  images: ProductImage[];
  seo: ProductSeo;
  isPublished: boolean;
  isActive: boolean;
}

export interface ProductDocument extends IProduct, Document {
  createdAt: Date;
  updatedAt: Date;
}

const measurementSchema = new Schema<Measurement>(
  {
    value: {
      type: Number,
      required: [true, "Measurement value is required"],
      min: [0, "Measurement value cannot be negative"],
    },
    unit: {
      type: String,
      required: [true, "Measurement unit is required"],
      trim: true,
    },
  },
  { _id: false },
);

const nutrientEntrySchema = new Schema<NutrientEntry>(
  {
    name: {
      type: String,
      required: [true, "Nutrient name is required"],
      trim: true,
    },
    per100g: {
      type: measurementSchema,
      required: [true, "Per 100 g value is required"],
    },
    perServing: {
      type: measurementSchema,
      required: [true, "Per serving value is required"],
    },
  },
  { _id: false },
);

const benefitSchema = new Schema<ProductBenefit>(
  {
    title: {
      type: String,
      required: [true, "Benefit title is required"],
      trim: true,
    },
    description: {
      type: String,
      required: [true, "Benefit description is required"],
      trim: true,
    },
  },
  { _id: false },
);

const productImageSchema = new Schema<ProductImage>(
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

const nutritionalInfoSchema = new Schema<NutritionalInfo>(
  {
    servingSize: {
      type: measurementSchema,
      required: [true, "Serving size is required"],
    },
    rdaNote: {
      type: String,
      required: [true, "RDA note is required"],
      trim: true,
    },
    macronutrients: {
      type: [nutrientEntrySchema],
      validate: {
        validator: (val: NutrientEntry[]) => Array.isArray(val) && val.length > 0,
        message: "At least one macronutrient entry is required",
      },
    },
    vitamins: {
      type: [nutrientEntrySchema],
      default: [],
    },
    essentialMinerals: {
      type: [nutrientEntrySchema],
      default: [],
    },
    otherComponents: {
      type: [nutrientEntrySchema],
      default: [],
    },
  },
  { _id: false },
);

const nonEmptyStringArray = {
  validator: (val: string[]) => Array.isArray(val) && val.length > 0,
  message: "At least one item is required",
};

const productSchema = new Schema<ProductDocument>(
  {
    name: {
      type: String,
      required: [true, "Product name is required"],
      trim: true,
      minlength: [2, "Product name must be at least 2 characters"],
      maxlength: [200, "Product name cannot exceed 200 characters"],
    },
    slug: {
      type: String,
      required: [true, "Product slug is required"],
      trim: true,
      lowercase: true,
      match: [/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Slug must contain lowercase alphanumeric words separated by hyphens"],
    },
    brand: {
      type: String,
      required: [true, "Brand is required"],
      trim: true,
    },
    category: {
      type: String,
      required: [true, "Category is required"],
      trim: true,
    },
    tagline: {
      type: String,
      trim: true,
    },
    description: {
      type: String,
      required: [true, "Product description is required"],
      trim: true,
    },
    productTypes: {
      type: [String],
      validate: nonEmptyStringArray,
    },
    features: {
      type: [String],
      validate: nonEmptyStringArray,
    },
    benefits: {
      type: [benefitSchema],
      validate: {
        validator: (val: ProductBenefit[]) => Array.isArray(val) && val.length > 0,
        message: "At least one product benefit is required",
      },
    },
    nutritionalInfo: {
      type: nutritionalInfoSchema,
      required: [true, "Nutritional information is required"],
    },
    ingredients: {
      type: new Schema<ProductIngredients>(
        {
          items: {
            type: [String],
            validate: nonEmptyStringArray,
          },
          additionalNote: {
            type: String,
            trim: true,
          },
        },
        { _id: false },
      ),
      required: [true, "Ingredients are required"],
    },
    servingRecommendations: {
      type: new Schema<ServingRecommendations>(
        {
          recommendedUsage: {
            type: String,
            required: [true, "Recommended usage is required"],
            trim: true,
          },
          servingSizeNote: {
            type: String,
            required: [true, "Serving size note is required"],
            trim: true,
          },
        },
        { _id: false },
      ),
      required: [true, "Serving recommendations are required"],
    },
    ageSuitability: {
      type: new Schema<AgeSuitability>(
        {
          suggestedWebsiteCategory: {
            type: String,
            required: [true, "Suggested website age category is required"],
            trim: true,
          },
          adultsGuidance: {
            type: String,
            required: [true, "Adults guidance is required"],
            trim: true,
          },
          childrenGuidance: {
            type: String,
            required: [true, "Children guidance is required"],
            trim: true,
          },
          recoveryGuidance: {
            type: String,
            required: [true, "Recovery guidance is required"],
            trim: true,
          },
        },
        { _id: false },
      ),
      required: [true, "Age suitability information is required"],
    },
    certificationsAndManufacturer: {
      type: new Schema<CertificationsAndManufacturer>(
        {
          fssaiLicenseNumber: {
            type: String,
            required: [true, "FSSAI licence number is required"],
            trim: true,
          },
          marketedBy: {
            type: String,
            required: [true, "Marketed by is required"],
            trim: true,
          },
          manufacturedBy: {
            type: String,
            required: [true, "Manufactured by is required"],
            trim: true,
          },
          productType: {
            type: String,
            required: [true, "Regulatory product type is required"],
            trim: true,
          },
        },
        { _id: false },
      ),
      required: [true, "Certifications and manufacturer details are required"],
    },
    preparationInstructions: {
      type: [String],
      validate: nonEmptyStringArray,
    },
    storageInstructions: {
      type: [String],
      validate: nonEmptyStringArray,
    },
    safetyInformation: {
      type: [String],
      validate: nonEmptyStringArray,
    },
    images: {
      type: [productImageSchema],
      default: [],
    },
    seo: {
      type: new Schema<ProductSeo>(
        {
          title: { type: String, trim: true },
          description: { type: String, trim: true },
          keywords: { type: [String], default: [] },
        },
        { _id: false },
      ),
      default: () => ({ keywords: [] }),
    },
    isPublished: {
      type: Boolean,
      default: false,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
    versionKey: false,
  },
);

productSchema.index({ slug: 1 }, { unique: true });
productSchema.index({ isPublished: 1, isActive: 1 });
productSchema.index({ brand: 1, category: 1 });

export const Product: Model<ProductDocument> =
  (models.Product as Model<ProductDocument> | undefined) ??
  model<ProductDocument>("Product", productSchema);
