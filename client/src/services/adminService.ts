import { apiClient, normalizeApiError } from "@/lib/apiClient";
import type { AdminDashboardOverview, AuthUser } from "@/types/auth";
import type { ApiSuccessResponse } from "@/types/product";

export async function fetchAdminSession(): Promise<AuthUser> {
  try {
    const response = await apiClient.get<ApiSuccessResponse<{ user: AuthUser }>>(
      "/admin/session",
    );
    return response.data.data.user;
  } catch (error) {
    throw normalizeApiError(error);
  }
}

export async function fetchAdminDashboard(): Promise<AdminDashboardOverview> {
  try {
    const response = await apiClient.get<ApiSuccessResponse<AdminDashboardOverview>>(
      "/admin/dashboard",
    );
    return response.data.data;
  } catch (error) {
    throw normalizeApiError(error);
  }
}
