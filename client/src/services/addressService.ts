import { apiClient, normalizeApiError } from "@/lib/apiClient";
import type { AddressInputPayload, CustomerAddress } from "@/types/auth";
import type { ApiSuccessResponse } from "@/types/product";

export async function fetchCustomerAddresses(): Promise<CustomerAddress[]> {
  try {
    const response = await apiClient.get<
      ApiSuccessResponse<{ addresses: CustomerAddress[] }>
    >("/addresses");
    return response.data.data.addresses;
  } catch (error) {
    throw normalizeApiError(error);
  }
}

export async function createCustomerAddress(
  payload: AddressInputPayload,
): Promise<CustomerAddress> {
  try {
    const response = await apiClient.post<
      ApiSuccessResponse<{ address: CustomerAddress }>
    >("/addresses", payload);
    return response.data.data.address;
  } catch (error) {
    throw normalizeApiError(error);
  }
}

export async function updateCustomerAddress(
  addressId: string,
  payload: Partial<AddressInputPayload>,
): Promise<CustomerAddress> {
  try {
    const response = await apiClient.patch<
      ApiSuccessResponse<{ address: CustomerAddress }>
    >(`/addresses/${encodeURIComponent(addressId)}`, payload);
    return response.data.data.address;
  } catch (error) {
    throw normalizeApiError(error);
  }
}

export async function deleteCustomerAddress(addressId: string): Promise<void> {
  try {
    await apiClient.delete<ApiSuccessResponse<{ deletedAddressId: string }>>(
      `/addresses/${encodeURIComponent(addressId)}`,
    );
  } catch (error) {
    throw normalizeApiError(error);
  }
}
