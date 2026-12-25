import type { AddressServiceability } from "../models/address.model";

export interface CheckoutShippingQuote {
  provider: "shiprocket";
  status: "pending_integration";
  pinCode: string;
  amount: number | null;
  currency: "INR";
  estimatedDeliveryDays: null;
  message: string;
}

/**
 * Shipping serviceability integration boundary for Shiprocket.
 * Phase 3.2 prepares the address serviceability shape and checkout placeholder
 * without making live Shiprocket API calls.
 */
export async function checkPinCodeServiceability(
  _pinCode: string,
): Promise<AddressServiceability> {
  return {
    provider: "shiprocket",
    status: "pending_integration",
    checkedAt: null,
  };
}

export async function getCheckoutShippingPlaceholder(
  pinCode: string,
): Promise<CheckoutShippingQuote> {
  return {
    provider: "shiprocket",
    status: "pending_integration",
    pinCode,
    amount: null,
    currency: "INR",
    estimatedDeliveryDays: null,
    message:
      "Shipping charges and courier availability will be calculated via Shiprocket once shipping integration is enabled.",
  };
}
