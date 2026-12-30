import { connectDatabase, disconnectDatabase } from "../config/database";
import { env } from "../config/env";
import { Product, ProductDocument, ProductVariant, ProductVariantDocument } from "../models";
import { AROWHEY_PRODUCT_DATA, AROWHEY_VARIANTS_DATA } from "./arowheyProduct.data";

export interface SeedProductsResult {
  product: ProductDocument;
  variants: ProductVariantDocument[];
}

export async function seedArowheyProduct(): Promise<SeedProductsResult> {
  // Operational visibility and media fields are initialized on insert only so
  // repeated seeding never overwrites client-managed publishing or image state.
  const { images, isPublished, isActive, ...catalogProductFields } = AROWHEY_PRODUCT_DATA;

  const product = await Product.findOneAndUpdate(
    { slug: AROWHEY_PRODUCT_DATA.slug },
    {
      $set: catalogProductFields,
      $setOnInsert: { images, isPublished, isActive },
    },
    {
      upsert: true,
      new: true,
      runValidators: true,
      setDefaultsOnInsert: true,
    },
  );

  const variants: ProductVariantDocument[] = [];

  for (const variantData of AROWHEY_VARIANTS_DATA) {
    // Protect client-managed operational pricing, SKU, inventory, media, and
    // active status during re-seeding by applying defaults only on initial insert.
    const {
      sku,
      skuStatus,
      sellingPrice,
      discountedPrice,
      pricingStatus,
      stockQuantity,
      availabilityStatus,
      images: variantImages,
      isActive: variantIsActive,
      ...catalogVariantFields
    } = variantData;

    const variant = await ProductVariant.findOneAndUpdate(
      { productId: product._id, slug: variantData.slug },
      {
        $set: {
          ...catalogVariantFields,
          productId: product._id,
        },
        $setOnInsert: {
          sku,
          skuStatus,
          sellingPrice,
          discountedPrice,
          pricingStatus,
          stockQuantity,
          availabilityStatus,
          images: variantImages,
          isActive: variantIsActive,
        },
      },
      {
        upsert: true,
        new: true,
        runValidators: true,
        setDefaultsOnInsert: true,
      },
    );
    variants.push(variant);
  }

  return { product, variants };
}

async function runSeedCli(): Promise<void> {
  if (!env.MONGODB_URI) {
    throw new Error("MONGODB_URI must be configured in server/.env before running the seed script.");
  }

  await connectDatabase(env.MONGODB_URI);

  try {
    const { product, variants } = await seedArowheyProduct();
    console.info(
      `Seeded product "${product.name}" (slug: ${product.slug}) with ${variants.length} variants: ${variants
        .map((v) => `${v.flavour} [MRP INR ${v.mrp.toFixed(2)}, pricing: ${v.pricingStatus}, SKU: ${v.sku ?? "pending"}]`)
        .join("; ")}`,
    );
  } finally {
    await disconnectDatabase();
  }
}

if (require.main === module) {
  runSeedCli().catch((error) => {
    console.error("Failed to seed AROWHEY++ product catalog:", error);
    process.exit(1);
  });
}
