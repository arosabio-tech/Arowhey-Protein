import { FilterQuery, SortOrder, Types } from "mongoose";
import {
  Product,
  ProductDocument,
  ProductVariant,
  ProductVariantDocument,
} from "../models";
import { ApiError } from "../utils/ApiError";
import {
  ListProductsQuery,
  ListProductVariantsQuery,
} from "../validators/product.validator";

export interface PublicProductWithVariants extends Record<string, unknown> {
  _id: Types.ObjectId;
  name: string;
  slug: string;
  variants: Record<string, unknown>[];
}

export interface PaginatedProductsResult {
  items: PublicProductWithVariants[];
  pagination: {
    page: number;
    limit: number;
    totalItems: number;
    totalPages: number;
    hasNextPage: boolean;
    hasPreviousPage: boolean;
  };
}

export interface ProductVariantsResult {
  product: {
    _id: Types.ObjectId;
    name: string;
    slug: string;
    brand: string;
    category: string;
  };
  variants: Record<string, unknown>[];
}

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function getProductSortOption(sort: ListProductsQuery["sort"]): Record<string, SortOrder> {
  switch (sort) {
    case "oldest":
      return { createdAt: 1 };
    case "name_asc":
      return { name: 1 };
    case "name_desc":
      return { name: -1 };
    case "newest":
    default:
      return { createdAt: -1 };
  }
}

export async function listPublishedProducts(
  query: ListProductsQuery,
): Promise<PaginatedProductsResult> {
  const filter: FilterQuery<ProductDocument> = {
    isPublished: true,
    isActive: true,
  };

  if (query.category) {
    filter.category = new RegExp(`^${escapeRegex(query.category)}$`, "i");
  }

  if (query.brand) {
    filter.brand = new RegExp(`^${escapeRegex(query.brand)}$`, "i");
  }

  if (query.search) {
    const searchRegex = new RegExp(escapeRegex(query.search), "i");
    filter.$or = [
      { name: searchRegex },
      { description: searchRegex },
      { brand: searchRegex },
      { category: searchRegex },
    ];
  }

  const skip = (query.page - 1) * query.limit;
  const sortOption = getProductSortOption(query.sort);

  const [products, totalItems] = await Promise.all([
    Product.find(filter).sort(sortOption).skip(skip).limit(query.limit).lean(),
    Product.countDocuments(filter),
  ]);

  const productIds = products.map((product) => product._id);
  const variants =
    productIds.length > 0
      ? await ProductVariant.find({
          productId: { $in: productIds },
          isActive: true,
        })
          .sort({ sortOrder: 1, createdAt: 1 })
          .lean()
      : [];

  const variantsByProductId = new Map<string, Record<string, unknown>[]>();
  for (const variant of variants) {
    const key = variant.productId.toString();
    const list = variantsByProductId.get(key) ?? [];
    list.push(variant as unknown as Record<string, unknown>);
    variantsByProductId.set(key, list);
  }

  const items: PublicProductWithVariants[] = products.map((product) => ({
    ...(product as unknown as Record<string, unknown>),
    _id: product._id as Types.ObjectId,
    name: product.name,
    slug: product.slug,
    variants: variantsByProductId.get((product._id as Types.ObjectId).toString()) ?? [],
  }));

  const totalPages = totalItems === 0 ? 0 : Math.ceil(totalItems / query.limit);

  return {
    items,
    pagination: {
      page: query.page,
      limit: query.limit,
      totalItems,
      totalPages,
      hasNextPage: query.page < totalPages,
      hasPreviousPage: query.page > 1 && totalPages > 0,
    },
  };
}

export async function getPublishedProductBySlug(
  slug: string,
): Promise<PublicProductWithVariants> {
  const product = await Product.findOne({
    slug,
    isPublished: true,
    isActive: true,
  }).lean();

  if (!product) {
    throw new ApiError(404, "Product not found");
  }

  const variants = await ProductVariant.find({
    productId: product._id,
    isActive: true,
  })
    .sort({ sortOrder: 1, createdAt: 1 })
    .lean();

  return {
    ...(product as unknown as Record<string, unknown>),
    _id: product._id as Types.ObjectId,
    name: product.name,
    slug: product.slug,
    variants: variants as unknown as Record<string, unknown>[],
  };
}

export async function getPublishedProductVariantsBySlug(
  slug: string,
  query: ListProductVariantsQuery,
): Promise<ProductVariantsResult> {
  const product = await Product.findOne(
    {
      slug,
      isPublished: true,
      isActive: true,
    },
    { _id: 1, name: 1, slug: 1, brand: 1, category: 1 },
  ).lean();

  if (!product) {
    throw new ApiError(404, "Product not found");
  }

  const variantFilter: FilterQuery<ProductVariantDocument> = {
    productId: product._id,
    isActive: true,
  };

  if (query.availability) {
    variantFilter.availabilityStatus = query.availability;
  }

  if (query.flavour) {
    variantFilter.flavour = new RegExp(`^${escapeRegex(query.flavour)}$`, "i");
  }

  const variants = await ProductVariant.find(variantFilter)
    .sort({ sortOrder: 1, createdAt: 1 })
    .lean();

  return {
    product: {
      _id: product._id as Types.ObjectId,
      name: product.name,
      slug: product.slug,
      brand: product.brand,
      category: product.category,
    },
    variants: variants as unknown as Record<string, unknown>[],
  };
}
