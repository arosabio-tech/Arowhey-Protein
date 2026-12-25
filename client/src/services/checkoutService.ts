import { apiClient, normalizeApiError } from "@/lib/apiClient";
import type {
  CheckoutValidationItemInput,
  CheckoutValidationSummary,
} from "@/types/auth";
import type { ApiSuccessResponse } from "@/types/product";

export async function validateCheckoutOnServer(payload: {
  addressId: string;
  items: CheckoutValidationItemInput[];
}): Promise<CheckoutValidationSummary> {
  try {
    const response = await apiClient.post<
      ApiSuccessResponse<CheckoutValidationSummary>
    >("/checkout/validate", payload);
    return response.data.data;
  } catch (error) {
    throw normalizeApiError(error);
  }
}
