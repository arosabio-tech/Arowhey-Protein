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

export type PendingOrConfirmedStatus = "pending_confirmation" | "confirmed";
export type AvailabilityStatus = "pending_confirmation" | "in_stock" | "out_of_stock";

export interface PackagingInfo {
  sachetCount: number;
  sachetWeightGrams: number;
  description: string;
}

export interface ProductVariant {
  _id: string;
  productId: string;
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
  createdAt: string;
  updatedAt: string;
}

export interface Product {
  _id: string;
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
  createdAt: string;
  updatedAt: string;
  variants: ProductVariant[];
}

export interface PaginationMeta {
  page: number;
  limit: number;
  totalItems: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
}

export interface PaginatedProductsData {
  items: Product[];
  pagination: PaginationMeta;
}

export interface ProductVariantsData {
  product: {
    _id: string;
    name: string;
    slug: string;
    brand: string;
    category: string;
  };
  variants: ProductVariant[];
}

export interface ApiSuccessResponse<T> {
  success: true;
  message: string;
  data: T;
}

export interface ApiErrorIssue {
  field: string;
  message: string;
}

export interface ApiErrorResponse {
  success: false;
  message: string;
  errors?: ApiErrorIssue[];
}

export interface ListProductsParams {
  page?: number;
  limit?: number;
  category?: string;
  brand?: string;
  search?: string;
  sort?: "newest" | "oldest" | "name_asc" | "name_desc";
}

export interface ListVariantsParams {
  availability?: AvailabilityStatus;
  flavour?: string;
}
