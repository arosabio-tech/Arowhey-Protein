import { Address, type SafeAddress, toSafeAddress } from "../models/address.model";
import { ApiError } from "../utils/ApiError";
import type {
  CreateAddressBody,
  UpdateAddressBody,
} from "../validators/address.validator";
import { checkPinCodeServiceability } from "./shipping.service";

const MAX_ADDRESSES_PER_CUSTOMER = 15;

export async function listCustomerAddresses(userId: string): Promise<SafeAddress[]> {
  const addresses = await Address.find({ userId }).sort({
    isDefault: -1,
    updatedAt: -1,
  });

  return addresses.map(toSafeAddress);
}

export async function createCustomerAddress(
  userId: string,
  input: CreateAddressBody,
): Promise<SafeAddress> {
  const existingCount = await Address.countDocuments({ userId });
  if (existingCount >= MAX_ADDRESSES_PER_CUSTOMER) {
    throw new ApiError(
      400,
      `You can save up to ${MAX_ADDRESSES_PER_CUSTOMER} delivery addresses.`,
    );
  }

  const shouldBeDefault = Boolean(input.isDefault) || existingCount === 0;
  if (shouldBeDefault && existingCount > 0) {
    await Address.updateMany({ userId, isDefault: true }, { $set: { isDefault: false } });
  }

  const serviceability = await checkPinCodeServiceability(input.pinCode);

  const created = await Address.create({
    userId,
    fullName: input.fullName,
    mobileNumber: input.mobileNumber,
    houseFlatBuilding: input.houseFlatBuilding,
    streetAreaLocality: input.streetAreaLocality,
    landmark: input.landmark,
    city: input.city,
    state: input.state,
    pinCode: input.pinCode,
    isDefault: shouldBeDefault,
    serviceability,
  });

  return toSafeAddress(created);
}

export async function updateCustomerAddress(
  userId: string,
  addressId: string,
  input: UpdateAddressBody,
): Promise<SafeAddress> {
  const addressDoc = await Address.findOne({ _id: addressId, userId });
  if (!addressDoc) {
    throw new ApiError(404, "Delivery address not found.");
  }

  if (input.isDefault === true) {
    await Address.updateMany(
      { userId, _id: { $ne: addressDoc._id }, isDefault: true },
      { $set: { isDefault: false } },
    );
  }

  if (input.fullName !== undefined) addressDoc.fullName = input.fullName;
  if (input.mobileNumber !== undefined) addressDoc.mobileNumber = input.mobileNumber;
  if (input.houseFlatBuilding !== undefined) {
    addressDoc.houseFlatBuilding = input.houseFlatBuilding;
  }
  if (input.streetAreaLocality !== undefined) {
    addressDoc.streetAreaLocality = input.streetAreaLocality;
  }
  if (input.landmark !== undefined) addressDoc.landmark = input.landmark;
  if (input.city !== undefined) addressDoc.city = input.city;
  if (input.state !== undefined) addressDoc.state = input.state;
  if (input.pinCode !== undefined && input.pinCode !== addressDoc.pinCode) {
    addressDoc.pinCode = input.pinCode;
    addressDoc.serviceability = await checkPinCodeServiceability(input.pinCode);
  }
  if (input.isDefault !== undefined) addressDoc.isDefault = input.isDefault;

  await addressDoc.save();
  return toSafeAddress(addressDoc);
}

export async function deleteCustomerAddress(
  userId: string,
  addressId: string,
): Promise<{ deletedAddressId: string }> {
  const deleted = await Address.findOneAndDelete({ _id: addressId, userId });
  if (!deleted) {
    throw new ApiError(404, "Delivery address not found.");
  }

  if (deleted.isDefault) {
    const fallback = await Address.findOne({ userId }).sort({ updatedAt: -1 });
    if (fallback) {
      fallback.isDefault = true;
      await fallback.save();
    }
  }

  return { deletedAddressId: addressId };
}
