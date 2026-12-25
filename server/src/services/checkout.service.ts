import { Address, type SafeAddress, toSafeAddress } from "../models/address.model";
import { Product } from "../models/product.model";
import { ProductVariant } from "../models/productVariant.model";
import { User, type SafeUser, toSafeUser } from "../models/user.model";
import { ApiError, type ValidationIssue } from "../utils/ApiError";
import type { ValidateCheckoutBody } from "../validators/checkout.validator";
import {
  type CheckoutShippingQuote,
  getCheckoutShippingPlaceholder,
} from "./shipping.service";

const MAX_QUANTITY_PER_VARIANT = 10;

export interface ValidatedCheckoutItem {
  productId: string;
  productName: string;
  productSlug: string;
  variantId: string;
  flavour: string;
  variantSlug: string;
  sku: string | null;
  packDescription: string;
  quantity: number;
  mrp: number;
  unitSellingPrice: number;
  lineMrpTotal: number;
  lineSubtotal: number;
  currency: "INR";
}

export interface CheckoutValidationSummary {
  customer: Pick<SafeUser, "id" | "fullName" | "email" | "mobileNumber">;
  deliveryAddress: SafeAddress;
  items: ValidatedCheckoutItem[];
  pricing: {
    currency: "INR";
    totalPacks: number;
    mrpTotal: number;
    subtotal: number;
    savingsTotal: number;
    shippingCharge: number | null;
    grandTotal: number | null;
    pricingAuthority: "server";
  };
  shipping: CheckoutShippingQuote;
  payment: {
    provider: "razorpay";
    status: "pending_integration";
    readyForPayment: false;
  };
  orderCreationAllowed: false;
}

function roundCurrency(value: number): number {
  return Number(value.toFixed(2));
}

export async function validateCustomerCheckout(
  userId: string,
  input: ValidateCheckoutBody,
): Promise<CheckoutValidationSummary> {
  const [userDoc, addressDoc] = await Promise.all([
    User.findById(userId),
    Address.findOne({ _id: input.addressId, userId }),
  ]);

  if (!userDoc || !userDoc.isActive) {
    throw new ApiError(401, "Authenticated account is unavailable or inactive.");
  }

  if (!addressDoc) {
    throw new ApiError(404, "Selected delivery address was not found for your account.");
  }

  const quantityByVariantId = new Map<string, number>();
  for (const item of input.items) {
    const updatedQty = (quantityByVariantId.get(item.variantId) ?? 0) + item.quantity;
    if (updatedQty > MAX_QUANTITY_PER_VARIANT) {
      throw new ApiError(
        400,
        `Maximum ${MAX_QUANTITY_PER_VARIANT} packs per flavour are allowed per checkout.`,
      );
    }
    quantityByVariantId.set(item.variantId, updatedQty);
  }

  const variantIds = Array.from(quantityByVariantId.keys());
  const variants = await ProductVariant.find({ _id: { $in: variantIds } });
  const variantMap = new Map(variants.map((variant) => [variant._id.toString(), variant]));

  const productIds = Array.from(
    new Set(variants.map((variant) => variant.productId.toString())),
  );
  const products = await Product.find({ _id: { $in: productIds } });
  const productMap = new Map(products.map((product) => [product._id.toString(), product]));

  const validatedItems: ValidatedCheckoutItem[] = [];
  const blockingIssues: ValidationIssue[] = [];
  let highestErrorStatus = 422;

  for (const [variantId, quantity] of quantityByVariantId.entries()) {
    const variant = variantMap.get(variantId);
    if (!variant || !variant.isActive) {
      blockingIssues.push({
        field: variantId,
        message: "Selected product variant is unavailable.",
      });
      continue;
    }

    const product = productMap.get(variant.productId.toString());
    if (!product || !product.isPublished || !product.isActive) {
      blockingIssues.push({
        field: variantId,
        message: `${variant.flavour} belongs to a product that is not currently published.`,
      });
      continue;
    }

    if (variant.availabilityStatus === "out_of_stock") {
      highestErrorStatus = 409;
      blockingIssues.push({
        field: variantId,
        message: `${variant.flavour} is currently out of stock.`,
      });
      continue;
    }

    if (
      variant.availabilityStatus !== "in_stock" ||
      variant.stockQuantity === null
    ) {
      blockingIssues.push({
        field: variantId,
        message: `Stock availability for ${variant.flavour} is pending confirmation.`,
      });
      continue;
    }

    if (variant.stockQuantity < quantity) {
      highestErrorStatus = 409;
      blockingIssues.push({
        field: variantId,
        message: `Only ${variant.stockQuantity} pack(s) of ${variant.flavour} are currently in stock.`,
      });
      continue;
    }

    if (
      variant.pricingStatus !== "confirmed" ||
      variant.sellingPrice === null ||
      variant.sellingPrice <= 0
    ) {
      blockingIssues.push({
        field: variantId,
        message: `Selling price for ${variant.flavour} is pending confirmation from AROWHEY++.`,
      });
      continue;
    }

    const effectiveUnitPrice =
      variant.discountedPrice !== null &&
      variant.discountedPrice > 0 &&
      variant.discountedPrice < variant.sellingPrice
        ? variant.discountedPrice
        : variant.sellingPrice;

    const lineMrpTotal = roundCurrency(variant.mrp * quantity);
    const lineSubtotal = roundCurrency(effectiveUnitPrice * quantity);

    validatedItems.push({
      productId: product._id.toString(),
      productName: product.name,
      productSlug: product.slug,
      variantId,
      flavour: variant.flavour,
      variantSlug: variant.slug,
      sku: variant.sku,
      packDescription: `${variant.netWeight.value} ${variant.netWeight.unit} (${variant.packaging.sachetCount} sachets)`,
      quantity,
      mrp: variant.mrp,
      unitSellingPrice: effectiveUnitPrice,
      lineMrpTotal,
      lineSubtotal,
      currency: "INR",
    });
  }

  if (blockingIssues.length > 0) {
    throw new ApiError(
      highestErrorStatus,
      blockingIssues[0].message,
      blockingIssues,
    );
  }

  const totalPacks = validatedItems.reduce((sum, item) => sum + item.quantity, 0);
  const mrpTotal = roundCurrency(
    validatedItems.reduce((sum, item) => sum + item.lineMrpTotal, 0),
  );
  const subtotal = roundCurrency(
    validatedItems.reduce((sum, item) => sum + item.lineSubtotal, 0),
  );
  const savingsTotal = roundCurrency(Math.max(0, mrpTotal - subtotal));

  const safeUser = toSafeUser(userDoc);
  const safeAddress = toSafeAddress(addressDoc);
  const shipping = await getCheckoutShippingPlaceholder(safeAddress.pinCode);

  return {
    customer: {
      id: safeUser.id,
      fullName: safeUser.fullName,
      email: safeUser.email,
      mobileNumber: safeUser.mobileNumber,
    },
    deliveryAddress: safeAddress,
    items: validatedItems,
    pricing: {
      currency: "INR",
      totalPacks,
      mrpTotal,
      subtotal,
      savingsTotal,
      shippingCharge: shipping.amount,
      grandTotal: shipping.amount === null ? null : roundCurrency(subtotal + shipping.amount),
      pricingAuthority: "server",
    },
    shipping,
    payment: {
      provider: "razorpay",
      status: "pending_integration",
      readyForPayment: false,
    },
    orderCreationAllowed: false,
  };
}
