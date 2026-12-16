import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { Types } from "mongoose";
import { Product, ProductVariant } from "../src/models";
import { AROWHEY_PRODUCT_DATA, AROWHEY_VARIANTS_DATA } from "../src/seeds/arowheyProduct.data";

describe("Product model validation", () => {
  it("accepts the authoritative AROWHEY++ product payload", async () => {
    const product = new Product(AROWHEY_PRODUCT_DATA);
    await assert.doesNotReject(async () => {
      await product.validate();
    });
  });

  it("rejects missing required fields and invalid slug format", async () => {
    const product = new Product({
      ...AROWHEY_PRODUCT_DATA,
      name: "",
      slug: "INVALID SLUG!",
      nutritionalInfo: undefined,
    });

    await assert.rejects(
      async () => {
        await product.validate();
      },
      (err: Error & { errors?: Record<string, unknown> }) => {
        assert.ok(err.errors?.name);
        assert.ok(err.errors?.slug);
        assert.ok(err.errors?.nutritionalInfo);
        return true;
      },
    );
  });

  it("rejects empty macronutrients, features, or benefits arrays", async () => {
    const product = new Product({
      ...AROWHEY_PRODUCT_DATA,
      features: [],
      benefits: [],
      nutritionalInfo: {
        ...AROWHEY_PRODUCT_DATA.nutritionalInfo,
        macronutrients: [],
      },
    });

    await assert.rejects(
      async () => {
        await product.validate();
      },
      (err: Error & { errors?: Record<string, unknown> }) => {
        assert.ok(err.errors?.features);
        assert.ok(err.errors?.benefits);
        assert.ok(err.errors?.["nutritionalInfo.macronutrients"]);
        return true;
      },
    );
  });
});

describe("ProductVariant model validation", () => {
  it("accepts both AROWHEY++ variants with pending SKU, pricing, and stock", async () => {
    const productId = new Types.ObjectId();

    for (const variantInput of AROWHEY_VARIANTS_DATA) {
      const variant = new ProductVariant({
        ...variantInput,
        productId,
      });
      await assert.doesNotReject(async () => {
        await variant.validate();
      });
    }
  });

  it("rejects sellingPrice > mrp, discountedPrice > sellingPrice, negative stock, and short SKU", async () => {
    const productId = new Types.ObjectId();
    const variant = new ProductVariant({
      ...AROWHEY_VARIANTS_DATA[0],
      productId,
      sku: "AB",
      sellingPrice: 1500,
      discountedPrice: 1600,
      stockQuantity: -5,
    });

    await assert.rejects(
      async () => {
        await variant.validate();
      },
      (err: Error & { errors?: Record<string, unknown> }) => {
        assert.ok(err.errors?.sku);
        assert.ok(err.errors?.sellingPrice);
        assert.ok(err.errors?.discountedPrice);
        assert.ok(err.errors?.stockQuantity);
        return true;
      },
    );
  });

  it("rejects missing parent productId and non-integer stockQuantity", async () => {
    const variant = new ProductVariant({
      ...AROWHEY_VARIANTS_DATA[0],
      stockQuantity: 10.5,
    });

    await assert.rejects(
      async () => {
        await variant.validate();
      },
      (err: Error & { errors?: Record<string, unknown> }) => {
        assert.ok(err.errors?.productId);
        assert.ok(err.errors?.stockQuantity);
        return true;
      },
    );
  });
});
