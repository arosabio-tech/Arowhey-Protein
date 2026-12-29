import { apiClient, normalizeApiError } from "@/lib/apiClient";
import type {
  AuthUser,
  ForgotPasswordPayload,
  ForgotPasswordResult,
  LoginPayload,
  RegisterPayload,
  RegistrationOtpChallengeResult,
  ResendRegistrationOtpPayload,
  ResendRegistrationOtpResult,
  ResetPasswordPayload,
  VerifyRegistrationOtpPayload,
  VerifyResetOtpPayload,
  VerifyResetOtpResult,
} from "@/types/auth";
import type { ApiSuccessResponse } from "@/types/product";

export async function registerCustomer(
  payload: RegisterPayload,
): Promise<RegistrationOtpChallengeResult> {
  try {
    const response = await apiClient.post<
      ApiSuccessResponse<RegistrationOtpChallengeResult>
    >("/auth/register", payload);
    return response.data.data;
  } catch (error) {
    throw normalizeApiError(error);
  }
}

export async function verifyRegistrationOtp(
  payload: VerifyRegistrationOtpPayload,
): Promise<AuthUser> {
  try {
    const response = await apiClient.post<ApiSuccessResponse<{ user: AuthUser }>>(
      "/auth/verify-registration-otp",
      payload,
    );
    return response.data.data.user;
  } catch (error) {
    throw normalizeApiError(error);
  }
}

export async function resendRegistrationOtp(
  payload: ResendRegistrationOtpPayload,
): Promise<ResendRegistrationOtpResult> {
  try {
    const response = await apiClient.post<
      ApiSuccessResponse<ResendRegistrationOtpResult>
    >("/auth/resend-registration-otp", payload);
    return response.data.data;
  } catch (error) {
    throw normalizeApiError(error);
  }
}

export async function loginCustomer(payload: LoginPayload): Promise<AuthUser> {
  try {
    const response = await apiClient.post<ApiSuccessResponse<{ user: AuthUser }>>(
      "/auth/login",
      payload,
    );
    return response.data.data.user;
  } catch (error) {
    throw normalizeApiError(error);
  }
}

export async function logoutCustomer(): Promise<void> {
  try {
    await apiClient.post<ApiSuccessResponse<{ loggedOut: boolean }>>("/auth/logout");
  } catch (error) {
    throw normalizeApiError(error);
  }
}

export async function fetchCurrentUser(): Promise<AuthUser> {
  try {
    const response = await apiClient.get<ApiSuccessResponse<{ user: AuthUser }>>(
      "/auth/me",
    );
    return response.data.data.user;
  } catch (error) {
    throw normalizeApiError(error);
  }
}

export async function refreshAuthSession(): Promise<AuthUser> {
  try {
    const response = await apiClient.post<ApiSuccessResponse<{ user: AuthUser }>>(
      "/auth/refresh",
    );
    return response.data.data.user;
  } catch (error) {
    throw normalizeApiError(error);
  }
}

export async function loginAdmin(payload: LoginPayload): Promise<AuthUser> {
  try {
    const response = await apiClient.post<ApiSuccessResponse<{ user: AuthUser }>>(
      "/auth/admin/login",
      payload,
    );
    return response.data.data.user;
  } catch (error) {
    throw normalizeApiError(error);
  }
}

export async function logoutAdmin(): Promise<void> {
  try {
    await apiClient.post<ApiSuccessResponse<{ loggedOut: boolean }>>(
      "/auth/admin/logout",
    );
  } catch (error) {
    throw normalizeApiError(error);
  }
}

export async function refreshAdminAuthSession(): Promise<AuthUser> {
  try {
    const response = await apiClient.post<ApiSuccessResponse<{ user: AuthUser }>>(
      "/auth/admin/refresh",
    );
    return response.data.data.user;
  } catch (error) {
    throw normalizeApiError(error);
  }
}

export async function requestForgotPassword(
  payload: ForgotPasswordPayload,
): Promise<ForgotPasswordResult> {
  try {
    const response = await apiClient.post<ApiSuccessResponse<ForgotPasswordResult>>(
      "/auth/forgot-password",
      payload,
    );
    return response.data.data;
  } catch (error) {
    throw normalizeApiError(error);
  }
}

export async function verifyResetOtp(
  payload: VerifyResetOtpPayload,
): Promise<VerifyResetOtpResult> {
  try {
    const response = await apiClient.post<ApiSuccessResponse<VerifyResetOtpResult>>(
      "/auth/verify-reset-otp",
      payload,
    );
    return response.data.data;
  } catch (error) {
    throw normalizeApiError(error);
  }
}

export async function submitResetPassword(
  payload: ResetPasswordPayload,
): Promise<void> {
  try {
    await apiClient.post<ApiSuccessResponse<{ passwordUpdated: boolean }>>(
      "/auth/reset-password",
      payload,
    );
  } catch (error) {
    throw normalizeApiError(error);
  }
}
