import { create } from "zustand";
import { ApiClientError } from "@/lib/apiClient";
import { sanitizeClientErrorMessage } from "@/lib/notifications";
import {
  type FetchOrdersOutcome,
  fetchCustomerOrders,
} from "@/services/orderService";
import type { CustomerOrder, OrderHistoryLoadStatus } from "@/types/order";

interface OrderState {
  orders: CustomerOrder[];
  status: OrderHistoryLoadStatus;
  errorMessage: string | null;
  unavailableMessage: string | null;
  loadOrders: (
    fetcher?: () => Promise<FetchOrdersOutcome>,
  ) => Promise<void>;
  resetOrderState: () => void;
}

export const useOrderStore = create<OrderState>((set) => ({
  orders: [],
  status: "idle",
  errorMessage: null,
  unavailableMessage: null,

  loadOrders: async (fetcher = fetchCustomerOrders) => {
    set({
      status: "loading",
      errorMessage: null,
      unavailableMessage: null,
    });

    try {
      const outcome = await fetcher();
      if (outcome.status === "unavailable") {
        set({
          orders: [],
          status: "unavailable",
          errorMessage: null,
          unavailableMessage: outcome.message,
        });
        return;
      }

      set({
        orders: outcome.orders,
        status: "ready",
        errorMessage: null,
        unavailableMessage: null,
      });
    } catch (error) {
      const fallback = "Unable to load your order history right now. Please try again.";
      const message =
        error instanceof ApiClientError && error.statusCode === 401
          ? "Session expired. Please log in again."
          : sanitizeClientErrorMessage(error, fallback);

      set({
        orders: [],
        status: "error",
        errorMessage: message,
        unavailableMessage: null,
      });
    }
  },

  resetOrderState: () => {
    set({
      orders: [],
      status: "idle",
      errorMessage: null,
      unavailableMessage: null,
    });
  },
}));
