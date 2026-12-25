"use client";

import { toast } from "sonner";
import { ApiClientError } from "@/lib/apiClient";

export function sanitizeClientErrorMessage(
  error: unknown,
  fallback = "Something went wrong. Please try again.",
): string {
  if (error instanceof ApiClientError) {
    if (error.isNetworkError) {
      return "Unable to connect to the server. Please check your connection and try again.";
    }

    if (error.statusCode !== null && error.statusCode >= 500) {
      return fallback;
    }

    const cleaned = error.message.trim();
    if (cleaned.length > 0 && !cleaned.includes("\n    at ")) {
      return cleaned;
    }
    return fallback;
  }

  if (error instanceof Error) {
    const firstLine = error.message.split("\n")[0]?.trim() ?? "";
    if (
      firstLine.length > 0 &&
      firstLine.length <= 180 &&
      !firstLine.includes("Error:") &&
      !firstLine.includes("at ")
    ) {
      return firstLine;
    }
  }

  return fallback;
}

export function showLoadingToast(id: string, message: string): void {
  toast.loading(message, { id });
}

export function showSuccessToast(id: string, message: string): void {
  toast.success(message, { id, duration: 4000 });
}

export function showErrorToast(id: string, message: string): void {
  toast.error(message, { id, duration: 5000 });
}
