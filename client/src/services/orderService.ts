import { apiClient, normalizeApiError } from "@/lib/apiClient";
import type { CustomerOrder } from "@/types/order";
import type { ApiSuccessResponse } from "@/types/product";

export type FetchOrdersOutcome =
  | { status: "ready"; orders: CustomerOrder[] }
  | { status: "unavailable"; message: string };

/**
 * Queries the backend customer order history endpoint when available.
 * If the order history endpoint is not yet mounted (404/501), returns "unavailable"
 * instead of fabricating empty or dummy order records.
 */
export async function fetchCustomerOrders(): Promise<FetchOrdersOutcome> {
  try {
    const response = await apiClient.get<
      ApiSuccessResponse<{ orders: CustomerOrder[] }>
    >("/orders");
    const orders = Array.isArray(response.data?.data?.orders)
      ? response.data.data.orders
      : [];
    return { status: "ready", orders };
  } catch (error) {
    const normalized = normalizeApiError(error);
    if (normalized.statusCode === 404 || normalized.statusCode === 501) {
      return {
        status: "unavailable",
        message:
          "Order history service is not yet available. Orders will appear here once order placement is enabled.",
      };
    }
    throw normalized;
  }
}
