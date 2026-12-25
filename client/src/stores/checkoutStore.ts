import { create } from "zustand";
import {
  createCustomerAddress,
  deleteCustomerAddress,
  fetchCustomerAddresses,
  updateCustomerAddress,
} from "@/services/addressService";
import { validateCheckoutOnServer } from "@/services/checkoutService";
import type {
  AddressInputPayload,
  CheckoutValidationItemInput,
  CheckoutValidationSummary,
  CustomerAddress,
} from "@/types/auth";

interface CheckoutState {
  addresses: CustomerAddress[];
  selectedAddressId: string | null;
  isLoadingAddresses: boolean;
  addressLoadError: string | null;
  isValidatingCheckout: boolean;
  serverCheckoutSummary: CheckoutValidationSummary | null;
  checkoutValidationError: string | null;
  loadAddresses: () => Promise<void>;
  selectAddress: (addressId: string) => void;
  saveAddress: (
    payload: AddressInputPayload,
    editingAddressId?: string | null,
  ) => Promise<CustomerAddress>;
  removeAddress: (addressId: string) => Promise<void>;
  validateCheckout: (
    addressId: string,
    items: CheckoutValidationItemInput[],
  ) => Promise<void>;
  clearCheckoutValidation: () => void;
  resetCheckoutState: () => void;
}

export const useCheckoutStore = create<CheckoutState>((set, get) => ({
  addresses: [],
  selectedAddressId: null,
  isLoadingAddresses: false,
  addressLoadError: null,
  isValidatingCheckout: false,
  serverCheckoutSummary: null,
  checkoutValidationError: null,

  loadAddresses: async () => {
    set({ isLoadingAddresses: true, addressLoadError: null });
    try {
      const addresses = await fetchCustomerAddresses();
      const currentSelected = get().selectedAddressId;
      const stillExists = currentSelected
        ? addresses.some((item) => item.id === currentSelected)
        : false;
      const nextSelected = stillExists
        ? currentSelected
        : (addresses.find((item) => item.isDefault)?.id ?? addresses[0]?.id ?? null);

      set({
        addresses,
        selectedAddressId: nextSelected,
        isLoadingAddresses: false,
      });
    } catch (error) {
      set({
        isLoadingAddresses: false,
        addressLoadError:
          error instanceof Error
            ? error.message
            : "Unable to load your saved delivery addresses.",
      });
    }
  },

  selectAddress: (addressId) => {
    set({ selectedAddressId: addressId });
  },

  saveAddress: async (payload, editingAddressId) => {
    const existing = get().addresses;
    if (editingAddressId) {
      const updated = await updateCustomerAddress(editingAddressId, payload);
      const nextAddresses = existing.map((item) => {
        if (item.id === updated.id) return updated;
        return updated.isDefault ? { ...item, isDefault: false } : item;
      });
      set({ addresses: nextAddresses, selectedAddressId: updated.id });
      return updated;
    }

    const created = await createCustomerAddress(payload);
    const baseAddresses = created.isDefault
      ? existing.map((item) => ({ ...item, isDefault: false }))
      : existing;
    set({
      addresses: [created, ...baseAddresses],
      selectedAddressId: created.id,
    });
    return created;
  },

  removeAddress: async (addressId) => {
    await deleteCustomerAddress(addressId);
    const remaining = get().addresses.filter((item) => item.id !== addressId);
    const currentSelected = get().selectedAddressId;
    const nextSelected =
      currentSelected === addressId
        ? (remaining.find((item) => item.isDefault)?.id ?? remaining[0]?.id ?? null)
        : currentSelected;
    set({
      addresses: remaining,
      selectedAddressId: nextSelected,
    });
  },

  validateCheckout: async (addressId, items) => {
    if (items.length === 0) {
      set({
        isValidatingCheckout: false,
        serverCheckoutSummary: null,
        checkoutValidationError: null,
      });
      return;
    }

    set({ isValidatingCheckout: true, checkoutValidationError: null });
    try {
      const summary = await validateCheckoutOnServer({ addressId, items });
      set({
        isValidatingCheckout: false,
        serverCheckoutSummary: summary,
        checkoutValidationError: null,
      });
    } catch (error) {
      set({
        isValidatingCheckout: false,
        serverCheckoutSummary: null,
        checkoutValidationError:
          error instanceof Error
            ? error.message
            : "Checkout validation could not be completed by the server.",
      });
    }
  },

  clearCheckoutValidation: () => {
    set({
      isValidatingCheckout: false,
      serverCheckoutSummary: null,
      checkoutValidationError: null,
    });
  },

  resetCheckoutState: () => {
    set({
      addresses: [],
      selectedAddressId: null,
      isLoadingAddresses: false,
      addressLoadError: null,
      isValidatingCheckout: false,
      serverCheckoutSummary: null,
      checkoutValidationError: null,
    });
  },
}));
