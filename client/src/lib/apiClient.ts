import axios, { AxiosError } from "axios";
import { ApiErrorIssue, ApiErrorResponse } from "@/types/product";
import { clientEnv } from "./env";

export class ApiClientError extends Error {
  public readonly statusCode: number | null;
  public readonly isNetworkError: boolean;
  public readonly errors?: ApiErrorIssue[];

  constructor(
    message: string,
    statusCode: number | null = null,
    isNetworkError = false,
    errors?: ApiErrorIssue[],
  ) {
    super(message);
    this.name = "ApiClientError";
    this.statusCode = statusCode;
    this.isNetworkError = isNetworkError;
    this.errors = errors;
  }
}

export const apiClient = axios.create({
  baseURL: clientEnv.apiUrl,
  timeout: 10000,
  withCredentials: true,
  headers: {
    Accept: "application/json",
    "Content-Type": "application/json",
  },
});

export function normalizeApiError(error: unknown): ApiClientError {
  if (error instanceof ApiClientError) {
    return error;
  }

  if (axios.isAxiosError(error)) {
    const axiosError = error as AxiosError<ApiErrorResponse>;

    if (!axiosError.response) {
      return new ApiClientError(
        "Unable to reach the catalog service. Please ensure the backend server is running and try again.",
        null,
        true,
      );
    }

    const { status, data } = axiosError.response;
    const message =
      data?.message ||
      (status === 404
        ? "Requested resource was not found."
        : "An unexpected error occurred while communicating with the server.");

    return new ApiClientError(message, status, false, data?.errors);
  }

  if (error instanceof Error) {
    return new ApiClientError(error.message);
  }

  return new ApiClientError("An unexpected error occurred.");
}
