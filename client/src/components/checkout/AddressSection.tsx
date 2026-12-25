"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import {
  AlertCircle,
  Check,
  Loader2,
  MapPin,
  Pencil,
  Plus,
  Trash2,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { type AddressFormValues, addressFormSchema } from "@/lib/authValidation";
import { createZodResolver } from "@/lib/zodForm";
import { useCheckoutStore } from "@/stores/checkoutStore";
import type { CustomerAddress } from "@/types/auth";

interface AddressSectionProps {
  defaultRecipientName: string;
  defaultMobileNumber: string;
}

export function AddressSection({
  defaultRecipientName,
  defaultMobileNumber,
}: AddressSectionProps) {
  const addresses = useCheckoutStore((state) => state.addresses);
  const selectedAddressId = useCheckoutStore((state) => state.selectedAddressId);
  const isLoading = useCheckoutStore((state) => state.isLoadingAddresses);
  const loadError = useCheckoutStore((state) => state.addressLoadError);
  const selectAddress = useCheckoutStore((state) => state.selectAddress);
  const saveAddress = useCheckoutStore((state) => state.saveAddress);
  const removeAddress = useCheckoutStore((state) => state.removeAddress);

  const [formMode, setFormMode] = useState<"closed" | "create" | "edit">("closed");
  const [editingAddressId, setEditingAddressId] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<AddressFormValues>({
    resolver: createZodResolver(addressFormSchema),
    defaultValues: {
      fullName: defaultRecipientName,
      mobileNumber: defaultMobileNumber,
      houseFlatBuilding: "",
      streetAreaLocality: "",
      landmark: "",
      city: "",
      state: "",
      pinCode: "",
      isDefault: true,
    },
  });

  const effectiveFormMode: "closed" | "create" | "edit" =
    formMode === "edit"
      ? "edit"
      : formMode === "create" || (!isLoading && addresses.length === 0)
        ? "create"
        : "closed";

  const openCreateForm = () => {
    setFormError(null);
    setEditingAddressId(null);
    reset({
      fullName: defaultRecipientName,
      mobileNumber: defaultMobileNumber,
      houseFlatBuilding: "",
      streetAreaLocality: "",
      landmark: "",
      city: "",
      state: "",
      pinCode: "",
      isDefault: addresses.length === 0,
    });
    setFormMode("create");
  };

  const openEditForm = (address: CustomerAddress) => {
    setFormError(null);
    setEditingAddressId(address.id);
    reset({
      fullName: address.fullName,
      mobileNumber: address.mobileNumber,
      houseFlatBuilding: address.houseFlatBuilding,
      streetAreaLocality: address.streetAreaLocality,
      landmark: address.landmark ?? "",
      city: address.city,
      state: address.state,
      pinCode: address.pinCode,
      isDefault: address.isDefault,
    });
    setFormMode("edit");
  };

  const handleSaveAddress = async (values: AddressFormValues) => {
    setFormError(null);
    try {
      await saveAddress(
        {
          ...values,
          landmark: values.landmark?.trim() || undefined,
        },
        effectiveFormMode === "edit" ? editingAddressId : null,
      );
      setFormMode("closed");
      setEditingAddressId(null);
    } catch (error) {
      setFormError(
        error instanceof Error ? error.message : "Unable to save delivery address.",
      );
    }
  };

  const handleDeleteAddress = async (addressId: string) => {
    setFormError(null);
    setDeletingId(addressId);
    try {
      await removeAddress(addressId);
    } catch (error) {
      setFormError(
        error instanceof Error ? error.message : "Unable to delete delivery address.",
      );
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <section className="rounded-2xl border border-border-subtle bg-light/55 p-6 shadow-soft">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border-subtle pb-4">
        <div className="flex items-center gap-2.5">
          <MapPin className="h-5 w-5 text-navy" aria-hidden="true" />
          <div>
            <h2 className="font-display text-xl font-semibold text-ink">
              Delivery Address
            </h2>
            <p className="text-xs text-ink-muted">
              Select a saved Indian delivery address or add a new one.
            </p>
          </div>
        </div>

        {effectiveFormMode === "closed" && (
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={openCreateForm}
            className="bg-surface"
            data-testid="add-address-button"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            Add Address
          </Button>
        )}
      </div>

      {loadError && (
        <div
          role="alert"
          className="mt-4 flex items-start gap-2.5 rounded-lg border border-border-strong bg-surface p-3 text-sm text-ink"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-navy" aria-hidden="true" />
          <span>{loadError}</span>
        </div>
      )}

      {isLoading ? (
        <div className="py-8 text-center text-sm text-ink-secondary">
          Loading saved delivery addresses...
        </div>
      ) : (
        <>
          {addresses.length > 0 && (
            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              {addresses.map((address) => {
                const isSelected = selectedAddressId === address.id;
                return (
                  <div
                    key={address.id}
                    data-testid={`address-card-${address.id}`}
                    className={`rounded-xl border p-4 transition-colors ${
                      isSelected
                        ? "border-navy bg-surface shadow-soft"
                        : "border-border-subtle bg-surface/75 hover:border-border-strong"
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => selectAddress(address.id)}
                      className="flex w-full items-start gap-2.5 text-left"
                    >
                      <span
                        className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${
                          isSelected
                            ? "border-navy bg-primary text-navy"
                            : "border-border-strong bg-surface"
                        }`}
                      >
                        {isSelected && <Check className="h-3.5 w-3.5" aria-hidden="true" />}
                      </span>
                      <div className="space-y-1 text-sm">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-semibold text-ink">
                            {address.fullName}
                          </span>
                          {address.isDefault && (
                            <span className="rounded bg-light px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-navy">
                              Default
                            </span>
                          )}
                        </div>
                        <p className="text-xs leading-relaxed text-ink-secondary">
                          {address.houseFlatBuilding}, {address.streetAreaLocality}
                          {address.landmark ? `, ${address.landmark}` : ""}
                        </p>
                        <p className="text-xs text-ink-secondary">
                          {address.city}, {address.state} -{" "}
                          <span className="font-mono font-semibold text-ink">
                            {address.pinCode}
                          </span>
                        </p>
                        <p className="font-mono text-xs text-ink-muted">
                          +91 {address.mobileNumber}
                        </p>
                      </div>
                    </button>

                    <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-border-subtle pt-2.5 text-xs">
                      <span className="text-ink-muted">
                        Shiprocket:{" "}
                        {address.serviceability.status === "pending_integration"
                          ? "Check pending"
                          : address.serviceability.status}
                      </span>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => openEditForm(address)}
                          className="inline-flex items-center gap-1 font-medium text-ink-secondary hover:text-ink"
                        >
                          <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                          Edit
                        </button>
                        <button
                          type="button"
                          disabled={deletingId === address.id}
                          onClick={() => void handleDeleteAddress(address.id)}
                          className="inline-flex items-center gap-1 font-medium text-ink-secondary hover:text-navy disabled:opacity-50"
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                          Delete
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {effectiveFormMode !== "closed" && (
            <form
              onSubmit={handleSubmit(handleSaveAddress)}
              noValidate
              data-testid="address-form"
              className="mt-5 space-y-4 rounded-xl border border-border-subtle bg-surface p-5"
            >
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold uppercase tracking-wide text-ink">
                  {effectiveFormMode === "edit"
                    ? "Edit Delivery Address"
                    : "New Delivery Address"}
                </h3>
                {addresses.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setFormMode("closed")}
                    className="text-xs font-medium text-ink-secondary underline underline-offset-4 hover:text-ink"
                  >
                    Cancel
                  </button>
                )}
              </div>

              {formError && (
                <div
                  role="alert"
                  className="flex items-start gap-2 rounded-lg border border-border-strong bg-light p-3 text-xs text-ink"
                >
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-navy" aria-hidden="true" />
                  <span>{formError}</span>
                </div>
              )}

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1">
                  <label htmlFor="addr-fullName" className="block text-xs font-medium text-ink">
                    Recipient full name
                  </label>
                  <input
                    id="addr-fullName"
                    type="text"
                    {...register("fullName")}
                    className="h-10 w-full rounded-lg border border-border-subtle bg-surface px-3 text-sm text-ink focus:border-navy focus:outline-none"
                  />
                  {errors.fullName && (
                    <p className="text-xs text-navy">{errors.fullName.message}</p>
                  )}
                </div>

                <div className="space-y-1">
                  <label htmlFor="addr-mobile" className="block text-xs font-medium text-ink">
                    10-digit mobile number
                  </label>
                  <input
                    id="addr-mobile"
                    type="tel"
                    inputMode="numeric"
                    maxLength={10}
                    {...register("mobileNumber")}
                    className="h-10 w-full rounded-lg border border-border-subtle bg-surface px-3 font-mono text-sm text-ink focus:border-navy focus:outline-none"
                  />
                  {errors.mobileNumber && (
                    <p className="text-xs text-navy">{errors.mobileNumber.message}</p>
                  )}
                </div>
              </div>

              <div className="space-y-1">
                <label htmlFor="addr-house" className="block text-xs font-medium text-ink">
                  House / Flat / Building
                </label>
                <input
                  id="addr-house"
                  type="text"
                  {...register("houseFlatBuilding")}
                  className="h-10 w-full rounded-lg border border-border-subtle bg-surface px-3 text-sm text-ink focus:border-navy focus:outline-none"
                />
                {errors.houseFlatBuilding && (
                  <p className="text-xs text-navy">{errors.houseFlatBuilding.message}</p>
                )}
              </div>

              <div className="space-y-1">
                <label htmlFor="addr-street" className="block text-xs font-medium text-ink">
                  Street / Area / Locality
                </label>
                <input
                  id="addr-street"
                  type="text"
                  {...register("streetAreaLocality")}
                  className="h-10 w-full rounded-lg border border-border-subtle bg-surface px-3 text-sm text-ink focus:border-navy focus:outline-none"
                />
                {errors.streetAreaLocality && (
                  <p className="text-xs text-navy">{errors.streetAreaLocality.message}</p>
                )}
              </div>

              <div className="space-y-1">
                <label htmlFor="addr-landmark" className="block text-xs font-medium text-ink">
                  Landmark (optional)
                </label>
                <input
                  id="addr-landmark"
                  type="text"
                  {...register("landmark")}
                  className="h-10 w-full rounded-lg border border-border-subtle bg-surface px-3 text-sm text-ink focus:border-navy focus:outline-none"
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                <div className="space-y-1">
                  <label htmlFor="addr-city" className="block text-xs font-medium text-ink">
                    City
                  </label>
                  <input
                    id="addr-city"
                    type="text"
                    {...register("city")}
                    className="h-10 w-full rounded-lg border border-border-subtle bg-surface px-3 text-sm text-ink focus:border-navy focus:outline-none"
                  />
                  {errors.city && (
                    <p className="text-xs text-navy">{errors.city.message}</p>
                  )}
                </div>

                <div className="space-y-1">
                  <label htmlFor="addr-state" className="block text-xs font-medium text-ink">
                    State
                  </label>
                  <input
                    id="addr-state"
                    type="text"
                    {...register("state")}
                    className="h-10 w-full rounded-lg border border-border-subtle bg-surface px-3 text-sm text-ink focus:border-navy focus:outline-none"
                  />
                  {errors.state && (
                    <p className="text-xs text-navy">{errors.state.message}</p>
                  )}
                </div>

                <div className="space-y-1">
                  <label htmlFor="addr-pin" className="block text-xs font-medium text-ink">
                    6-digit PIN code
                  </label>
                  <input
                    id="addr-pin"
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    {...register("pinCode")}
                    className="h-10 w-full rounded-lg border border-border-subtle bg-surface px-3 font-mono text-sm text-ink focus:border-navy focus:outline-none"
                  />
                  {errors.pinCode && (
                    <p className="text-xs text-navy">{errors.pinCode.message}</p>
                  )}
                </div>
              </div>

              <label className="flex items-center gap-2 text-xs font-medium text-ink-secondary">
                <input
                  type="checkbox"
                  {...register("isDefault")}
                  className="h-4 w-4 rounded border-border-strong text-navy"
                />
                Use as my default delivery address
              </label>

              <div className="flex flex-wrap justify-end gap-2 pt-2">
                {addresses.length > 0 && (
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => setFormMode("closed")}
                  >
                    Cancel
                  </Button>
                )}
                <Button
                  type="submit"
                  variant="primary"
                  size="sm"
                  disabled={isSubmitting}
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                      Saving...
                    </>
                  ) : effectiveFormMode === "edit" ? (
                    "Save Changes"
                  ) : (
                    "Save Delivery Address"
                  )}
                </Button>
              </div>
            </form>
          )}
        </>
      )}
    </section>
  );
}
