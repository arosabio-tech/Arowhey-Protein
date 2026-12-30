import assert from "node:assert/strict";
import http from "node:http";
import { AddressInfo } from "node:net";
import { after, before, beforeEach, describe, it } from "node:test";
import mongoose from "mongoose";
import { createApp } from "../src/app";
import { Product, ProductVariant } from "../src/models";
import { AROWHEY_PRODUCT_DATA, AROWHEY_VARIANTS_DATA } from "../src/seeds/arowheyProduct.data";
import { seedArowheyProduct } from "../src/seeds/seedProducts";
import { getIsolatedTestMongoUri } from "./testDb";

const SUITE_DB_NAME = "arowhey_protein_ecommerce_test";

let server: http.Server;
let baseUrl: string;

describe("Product & Variant persistence and public API integration", () => {
  before(async () => {
    const testUri = getIsolatedTestMongoUri(SUITE_DB_NAME);
    await mongoose.connect(testUri, { serverSelectionTimeoutMS: 5000 });
    await Product.syncIndexes();
    await ProductVariant.syncIndexes();

    const app = createApp();
    server = http.createServer(app);
    await new Promise<void>((resolve) => {
      server.listen(0, "127.0.0.1", () => resolve());
    });
    const address = server.address() as AddressInfo;
    baseUrl = `http://127.0.0.1:${address.port}/api/v1`;
  });

  beforeEach(async () => {
    await ProductVariant.deleteMany({});
    await Product.deleteMany({});
  });

  after(async () => {
    if (mongoose.connection.readyState === 1) {
      await ProductVariant.deleteMany({});
      await Product.deleteMany({});
      await mongoose.disconnect();
    }
    if (server) {
      await new Promise<void>((resolve, reject) => {
        server.close((err) => (err ? reject(err) : resolve()));
      });
    }
  });

  it("seeds one AROWHEY++ product and two variants idempotently without duplicates", async () => {
    const first = await seedArowheyProduct();
    const second = await seedArowheyProduct();

    assert.equal(first.product._id.toString(), second.product._id.toString());
    assert.equal(await Product.countDocuments({}), 1);
    assert.equal(await ProductVariant.countDocuments({}), 2);

    const variants = await ProductVariant.find({ productId: first.product._id }).sort({ sortOrder: 1 });
    assert.deepEqual(
      variants.map((v) => v.flavour),
      ["Chocolate", "Kesar Elaichi"],
    );
    for (const v of variants) {
      assert.equal(v.mrp, 1312.5);
      assert.equal(v.sellingPrice, null);
      assert.equal(v.sku, null);
      assert.equal(v.stockQuantity, null);
      assert.equal(v.pricingStatus, "pending_confirmation");
      assert.equal(v.skuStatus, "pending_confirmation");
      assert.equal(v.availabilityStatus, "pending_confirmation");
    }
  });

  it("prevents duplicate non-null SKUs while permitting multiple null SKUs", async () => {
    const { product } = await seedArowheyProduct();

    await ProductVariant.create({
      ...AROWHEY_VARIANTS_DATA[0],
      productId: product._id,
      flavour: "Duplicate SKU Test 1",
      slug: "dup-sku-test-1",
      sku: "AROWHEY-TEST-001",
      skuStatus: "confirmed",
    });

    await assert.rejects(
      async () => {
        await ProductVariant.create({
          ...AROWHEY_VARIANTS_DATA[1],
          productId: product._id,
          flavour: "Duplicate SKU Test 2",
          slug: "dup-sku-test-2",
          sku: "AROWHEY-TEST-001",
          skuStatus: "confirmed",
        });
      },
      (err: { code?: number }) => {
        assert.equal(err.code, 11000);
        return true;
      },
    );
  });

  it("serves paginated published products, product details, and variants via public APIs", async () => {
    await seedArowheyProduct();

    const listRes = await fetch(`${baseUrl}/products?page=1&limit=10`);
    assert.equal(listRes.status, 200);
    const listBody = (await listRes.json()) as {
      success: boolean;
      data: {
        items: Array<{
          slug: string;
          name: string;
          nutritionalInfo: {
            servingSize: { value: number; unit: string };
            macronutrients: Array<{ name: string }>;
          };
          variants: Array<{ flavour: string; mrp: number; sellingPrice: number | null }>;
        }>;
        pagination: { page: number; limit: number; totalItems: number; totalPages: number };
      };
    };

    assert.equal(listBody.success, true);
    assert.equal(listBody.data.items.length, 1);
    assert.equal(listBody.data.pagination.totalItems, 1);
    assert.equal(listBody.data.pagination.totalPages, 1);
    assert.equal(listBody.data.items[0].slug, AROWHEY_PRODUCT_DATA.slug);
    assert.equal(listBody.data.items[0].variants.length, 2);

    const detailRes = await fetch(`${baseUrl}/products/${AROWHEY_PRODUCT_DATA.slug}`);
    assert.equal(detailRes.status, 200);
    const detailBody = (await detailRes.json()) as {
      success: boolean;
      data: {
        name: string;
        certificationsAndManufacturer: { fssaiLicenseNumber: string };
        nutritionalInfo: {
          servingSize: { value: number; unit: string };
          vitamins: Array<{ name: string }>;
          essentialMinerals: Array<{ name: string }>;
          otherComponents: Array<{ name: string }>;
        };
        variants: Array<{ flavour: string; mrp: number }>;
      };
    };

    assert.equal(detailBody.success, true);
    assert.equal(detailBody.data.certificationsAndManufacturer.fssaiLicenseNumber, "10821999000478");
    assert.equal(detailBody.data.nutritionalInfo.servingSize.value, 33.3);
    assert.equal(detailBody.data.nutritionalInfo.vitamins.length, 9);
    assert.equal(detailBody.data.nutritionalInfo.essentialMinerals.length, 9);
    assert.equal(detailBody.data.nutritionalInfo.otherComponents.length, 2);
    assert.deepEqual(
      detailBody.data.variants.map((v) => v.flavour),
      ["Chocolate", "Kesar Elaichi"],
    );

    const variantsRes = await fetch(
      `${baseUrl}/products/${AROWHEY_PRODUCT_DATA.slug}/variants?flavour=Chocolate`,
    );
    assert.equal(variantsRes.status, 200);
    const variantsBody = (await variantsRes.json()) as {
      success: boolean;
      data: {
        product: { slug: string };
        variants: Array<{ flavour: string; mrp: number }>;
      };
    };

    assert.equal(variantsBody.success, true);
    assert.equal(variantsBody.data.product.slug, AROWHEY_PRODUCT_DATA.slug);
    assert.equal(variantsBody.data.variants.length, 1);
    assert.equal(variantsBody.data.variants[0].flavour, "Chocolate");
    assert.equal(variantsBody.data.variants[0].mrp, 1312.5);
  });

  it("filters out inactive variants, unpublished products, and inactive products", async () => {
    const { product } = await seedArowheyProduct();

    await ProductVariant.updateOne(
      { productId: product._id, slug: "kesar-elaichi" },
      { $set: { isActive: false } },
    );

    const activeVariantRes = await fetch(`${baseUrl}/products/${product.slug}/variants`);
    assert.equal(activeVariantRes.status, 200);
    const activeVariantBody = (await activeVariantRes.json()) as {
      data: { variants: Array<{ flavour: string }> };
    };
    assert.deepEqual(
      activeVariantBody.data.variants.map((v) => v.flavour),
      ["Chocolate"],
    );

    await Product.create({
      ...AROWHEY_PRODUCT_DATA,
      name: "Unpublished Draft Product",
      slug: "unpublished-draft-product",
      isPublished: false,
      isActive: true,
    });

    await Product.create({
      ...AROWHEY_PRODUCT_DATA,
      name: "Inactive Product",
      slug: "inactive-product",
      isPublished: true,
      isActive: false,
    });

    const listRes = await fetch(`${baseUrl}/products`);
    const listBody = (await listRes.json()) as {
      data: { items: Array<{ slug: string }> };
    };
    assert.deepEqual(
      listBody.data.items.map((p) => p.slug),
      [product.slug],
    );

    const draftDetailRes = await fetch(`${baseUrl}/products/unpublished-draft-product`);
    assert.equal(draftDetailRes.status, 404);

    const inactiveDetailRes = await fetch(`${baseUrl}/products/inactive-product`);
    assert.equal(inactiveDetailRes.status, 404);

    const inactiveVariantsRes = await fetch(`${baseUrl}/products/inactive-product/variants`);
    assert.equal(inactiveVariantsRes.status, 404);
  });

  it("returns 404 for missing products and 400 for invalid slugs or query params", async () => {
    await seedArowheyProduct();

    const missingProductRes = await fetch(`${baseUrl}/products/non-existent-product`);
    assert.equal(missingProductRes.status, 404);
    const missingProductBody = (await missingProductRes.json()) as { success: boolean; message: string };
    assert.equal(missingProductBody.success, false);
    assert.equal(missingProductBody.message, "Product not found");

    const missingVariantsRes = await fetch(`${baseUrl}/products/non-existent-product/variants`);
    assert.equal(missingVariantsRes.status, 404);

    const invalidSlugRes = await fetch(`${baseUrl}/products/INVALID_SLUG!`);
    assert.equal(invalidSlugRes.status, 400);
    const invalidSlugBody = (await invalidSlugRes.json()) as { success: boolean; message: string };
    assert.equal(invalidSlugBody.success, false);
    assert.equal(invalidSlugBody.message, "Validation failed");

    const invalidPageRes = await fetch(`${baseUrl}/products?page=0`);
    assert.equal(invalidPageRes.status, 400);

    const invalidLimitRes = await fetch(`${baseUrl}/products?limit=999`);
    assert.equal(invalidLimitRes.status, 400);

    const invalidSortRes = await fetch(`${baseUrl}/products?sort=invalid_sort`);
    assert.equal(invalidSortRes.status, 400);

    const invalidAvailabilityRes = await fetch(
      `${baseUrl}/products/${AROWHEY_PRODUCT_DATA.slug}/variants?availability=invalid`,
    );
    assert.equal(invalidAvailabilityRes.status, 400);
  });

  it("preserves client-managed operational fields on repeated seeding", async () => {
    const { product } = await seedArowheyProduct();

    await Product.updateOne(
      { _id: product._id },
      {
        $set: {
          images: [
            {
              url: "https://res.cloudinary.com/demo/image/upload/arowhey-main.jpg",
              alt: "AROWHEY++ pack",
              isPrimary: true,
              sortOrder: 0,
            },
          ],
          isPublished: false,
          isActive: false,
        },
      },
    );

    await ProductVariant.updateOne(
      { productId: product._id, slug: "chocolate" },
      {
        $set: {
          sku: "AROWHEY-CHOC-300G",
          skuStatus: "confirmed",
          sellingPrice: 1199,
          discountedPrice: 1099,
          pricingStatus: "confirmed",
          stockQuantity: 42,
          availabilityStatus: "in_stock",
          images: [
            {
              url: "https://res.cloudinary.com/demo/image/upload/chocolate.jpg",
              alt: "Chocolate variant",
              isPrimary: true,
              sortOrder: 0,
            },
          ],
          isActive: false,
        },
      },
    );

    await seedArowheyProduct();

    const updatedProduct = await Product.findById(product._id).lean();
    assert.ok(updatedProduct);
    assert.equal(updatedProduct.isPublished, false);
    assert.equal(updatedProduct.isActive, false);
    assert.equal(updatedProduct.images.length, 1);
    assert.equal(
      updatedProduct.images[0].url,
      "https://res.cloudinary.com/demo/image/upload/arowhey-main.jpg",
    );

    const updatedVariant = await ProductVariant.findOne({
      productId: product._id,
      slug: "chocolate",
    }).lean();
    assert.ok(updatedVariant);
    assert.equal(updatedVariant.sku, "AROWHEY-CHOC-300G");
    assert.equal(updatedVariant.skuStatus, "confirmed");
    assert.equal(updatedVariant.sellingPrice, 1199);
    assert.equal(updatedVariant.discountedPrice, 1099);
    assert.equal(updatedVariant.pricingStatus, "confirmed");
    assert.equal(updatedVariant.stockQuantity, 42);
    assert.equal(updatedVariant.availabilityStatus, "in_stock");
    assert.equal(updatedVariant.isActive, false);
    assert.equal(updatedVariant.images.length, 1);
    assert.equal(
      updatedVariant.images[0].url,
      "https://res.cloudinary.com/demo/image/upload/chocolate.jpg",
    );
  });
});
