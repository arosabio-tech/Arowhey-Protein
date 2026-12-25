import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { getCustomerInitials } from "../src/components/account/AccountShell";
import { ApiClientError } from "../src/lib/apiClient";
import { useAuthStore } from "../src/stores/authStore";
import { useCheckoutStore } from "../src/stores/checkoutStore";
import { useOrderStore } from "../src/stores/orderStore";
import type { CustomerOrder } from "../src/types/order";

describe("Customer account initials & order history store states", () => {
  it("computes initials accurately from customer full names", () => {
    assert.equal(getCustomerInitials("Aarav Mehta"), "AM");
    assert.equal(getCustomerInitials("Priya"), "PR");
    assert.equal(getCustomerInitials("   "), "AR");
  });

  it("transitions through loading, zero-orders ready state, populated orders, unavailable state, and error/retry recovery", async () => {
    const store = useOrderStore;
    store.getState().resetOrderState();

    // 1. Confirmed zero orders
    await store.getState().loadOrders(async () => ({
      status: "ready",
      orders: [],
    }));
    assert.equal(store.getState().status, "ready");
    assert.equal(store.getState().orders.length, 0);
    assert.equal(store.getState().errorMessage, null);

    // 2. Populated real order records
    const sampleOrder: CustomerOrder = {
      id: "ord_1",
      orderNumber: "ARW-2026-0001",
      createdAt: "2026-12-22T06:00:00.000Z",
      items: [
        {
          variantId: "var_choc",
          productName: "AROWHEY++ Sugar-Free Whey Protein Powder",
          flavour: "Chocolate",
          quantity: 1,
          unitPrice: 1200,
          lineTotal: 1200,
        },
      ],
      totalAmount: 1200,
      currency: "INR",
      paymentStatus: "Paid",
      orderStatus: "Processing",
    };
    await store.getState().loadOrders(async () => ({
      status: "ready",
      orders: [sampleOrder],
    }));
    assert.equal(store.getState().status, "ready");
    assert.equal(store.getState().orders.length, 1);
    assert.equal(store.getState().orders[0]?.orderNumber, "ARW-2026-0001");

    // 3. Backend order API unavailable (404/501) must never fake an empty ready state
    await store.getState().loadOrders(async () => ({
      status: "unavailable",
      message: "Order history service is not yet available.",
    }));
    assert.equal(store.getState().status, "unavailable");
    assert.equal(store.getState().orders.length, 0);

    // 4. API failure sets sanitized error state, then Retry recovers cleanly
    await store.getState().loadOrders(async () => {
      throw new ApiClientError("Database failure stack trace", 500, false);
    });
    assert.equal(store.getState().status, "error");
    assert.equal(
      store.getState().errorMessage,
      "Unable to load your order history right now. Please try again.",
    );

    await store.getState().loadOrders(async () => ({
      status: "ready",
      orders: [sampleOrder],
    }));
    assert.equal(store.getState().status, "ready");
    assert.equal(store.getState().orders.length, 1);
  });

  it("clears order and address stores when clearUserState runs on logout/expiry", () => {
    useOrderStore.setState({
      status: "ready",
      orders: [
        {
          id: "ord_2",
          orderNumber: "ARW-2",
          createdAt: "2026-12-22T06:00:00.000Z",
          items: [],
          totalAmount: 0,
          currency: "INR",
        },
      ],
    });
    useCheckoutStore.setState({
      selectedAddressId: "addr_123",
    });

    useAuthStore.getState().clearUserState();

    assert.equal(useOrderStore.getState().status, "idle");
    assert.equal(useOrderStore.getState().orders.length, 0);
    assert.equal(useCheckoutStore.getState().selectedAddressId, null);
  });
});
