import { create } from "zustand";
import { ApiClientError } from "@/lib/apiClient";
import { isAdminPanelRole } from "@/lib/authValidation";
import { showErrorToast } from "@/lib/notifications";
import { fetchAdminSession } from "@/services/adminService";
import {
  fetchCurrentUser,
  loginAdmin as loginAdminService,
  loginCustomer,
  logoutAdmin as logoutAdminService,
  logoutCustomer,
  refreshAdminAuthSession,
  refreshAuthSession,
  registerCustomer,
  verifyRegistrationOtp as verifyRegistrationOtpService,
} from "@/services/authService";
import { useCheckoutStore } from "@/stores/checkoutStore";
import { useOrderStore } from "@/stores/orderStore";
import type {
  AdminSessionStatus,
  AuthUser,
  LoginPayload,
  RegisterPayload,
  RegistrationOtpChallengeResult,
  VerifyRegistrationOtpPayload,
} from "@/types/auth";

interface AuthState {
  user: AuthUser | null;
  isInitialized: boolean;
  isLoadingSession: boolean;
  sessionError: string | null;
  adminSessionStatus: AdminSessionStatus;
  isLoadingAdminSession: boolean;
  adminSessionError: string | null;
  ensureSession: (force?: boolean) => Promise<AuthUser | null>;
  ensureAdminSession: (force?: boolean) => Promise<{
    status: AdminSessionStatus;
    user: AuthUser | null;
  }>;
  login: (payload: LoginPayload) => Promise<AuthUser>;
  loginAdmin: (payload: LoginPayload) => Promise<AuthUser>;
  register: (payload: RegisterPayload) => Promise<RegistrationOtpChallengeResult>;
  verifyRegistrationOtp: (
    payload: VerifyRegistrationOtpPayload,
  ) => Promise<AuthUser>;
  logout: () => Promise<void>;
  logoutAdmin: () => Promise<void>;
  clearUserState: () => void;
}

let inFlightSessionRequest: Promise<AuthUser | null> | null = null;
let inFlightAdminSessionRequest: Promise<{
  status: AdminSessionStatus;
  user: AuthUser | null;
}> | null = null;

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  isInitialized: false,
  isLoadingSession: false,
  sessionError: null,
  adminSessionStatus: "unknown",
  isLoadingAdminSession: false,
  adminSessionError: null,

  ensureSession: async (force = false) => {
    const state = get();
    if (!force && state.isInitialized) {
      return state.user;
    }

    if (inFlightSessionRequest) {
      return inFlightSessionRequest;
    }

    inFlightSessionRequest = (async () => {
      const hadActiveUser = state.user !== null;
      set({ isLoadingSession: true, sessionError: null });
      try {
        const user = await fetchCurrentUser();
        set({
          user,
          isInitialized: true,
          isLoadingSession: false,
          sessionError: null,
          adminSessionStatus: isAdminPanelRole(user.role)
            ? "authorized"
            : "forbidden",
        });
        return user;
      } catch (error) {
        if (error instanceof ApiClientError && error.statusCode === 401) {
          try {
            const refreshedUser = await refreshAuthSession();
            set({
              user: refreshedUser,
              isInitialized: true,
              isLoadingSession: false,
              sessionError: null,
              adminSessionStatus: isAdminPanelRole(refreshedUser.role)
                ? "authorized"
                : "forbidden",
            });
            return refreshedUser;
          } catch {
            if (hadActiveUser) {
              showErrorToast(
                "auth-session-expired",
                "Session expired. Please log in again.",
              );
            }
            set({
              user: null,
              isInitialized: true,
              isLoadingSession: false,
              sessionError: null,
              adminSessionStatus: "unauthenticated",
            });
            return null;
          }
        }

        const message =
          error instanceof Error
            ? error.message
            : "Unable to verify login session.";
        set({
          user: null,
          isInitialized: true,
          isLoadingSession: false,
          sessionError: message,
          adminSessionStatus: "error",
        });
        return null;
      } finally {
        inFlightSessionRequest = null;
      }
    })();

    return inFlightSessionRequest;
  },

  ensureAdminSession: async (force = false) => {
    const state = get();
    if (
      !force &&
      state.isInitialized &&
      state.adminSessionStatus !== "unknown" &&
      state.adminSessionStatus !== "error"
    ) {
      return {
        status: state.adminSessionStatus,
        user: state.user,
      };
    }

    if (inFlightAdminSessionRequest) {
      return inFlightAdminSessionRequest;
    }

    inFlightAdminSessionRequest = (async () => {
      const hadAuthorizedAdmin =
        state.user !== null && isAdminPanelRole(state.user.role);
      set({ isLoadingAdminSession: true, adminSessionError: null });

      const handleForbidden = async (message: string) => {
        let currentCustomer = get().user;
        if (!currentCustomer) {
          try {
            currentCustomer = await fetchCurrentUser();
          } catch {
            currentCustomer = null;
          }
        }
        set({
          user: currentCustomer,
          isInitialized: true,
          isLoadingAdminSession: false,
          adminSessionStatus: "forbidden",
          adminSessionError: message,
        });
        return {
          status: "forbidden" as const,
          user: currentCustomer,
        };
      };

      try {
        const adminUser = await fetchAdminSession();
        set({
          user: adminUser,
          isInitialized: true,
          isLoadingSession: false,
          isLoadingAdminSession: false,
          sessionError: null,
          adminSessionStatus: "authorized",
          adminSessionError: null,
        });
        return {
          status: "authorized" as const,
          user: adminUser,
        };
      } catch (error) {
        if (error instanceof ApiClientError && error.statusCode === 403) {
          return handleForbidden(error.message);
        }

        if (error instanceof ApiClientError && error.statusCode === 401) {
          try {
            const refreshedAdmin = await refreshAdminAuthSession();
            set({
              user: refreshedAdmin,
              isInitialized: true,
              isLoadingSession: false,
              isLoadingAdminSession: false,
              sessionError: null,
              adminSessionStatus: "authorized",
              adminSessionError: null,
            });
            return {
              status: "authorized" as const,
              user: refreshedAdmin,
            };
          } catch (refreshError) {
            if (
              refreshError instanceof ApiClientError &&
              refreshError.statusCode === 403
            ) {
              return handleForbidden(refreshError.message);
            }

            if (hadAuthorizedAdmin) {
              showErrorToast(
                "admin-session-expired",
                "Session expired. Please log in again.",
              );
            }
            set({
              user: null,
              isInitialized: true,
              isLoadingSession: false,
              isLoadingAdminSession: false,
              adminSessionStatus: "unauthenticated",
              adminSessionError: null,
            });
            return {
              status: "unauthenticated" as const,
              user: null,
            };
          }
        }

        const message =
          error instanceof Error
            ? error.message
            : "Unable to verify administrative session.";
        set({
          isInitialized: true,
          isLoadingAdminSession: false,
          adminSessionStatus: "error",
          adminSessionError: message,
        });
        return {
          status: "error" as const,
          user: get().user,
        };
      } finally {
        inFlightAdminSessionRequest = null;
      }
    })();

    return inFlightAdminSessionRequest;
  },

  login: async (payload) => {
    const user = await loginCustomer(payload);
    set({
      user,
      isInitialized: true,
      isLoadingSession: false,
      sessionError: null,
      adminSessionStatus: isAdminPanelRole(user.role)
        ? "authorized"
        : "forbidden",
      adminSessionError: null,
    });
    return user;
  },

  loginAdmin: async (payload) => {
    const user = await loginAdminService(payload);
    set({
      user,
      isInitialized: true,
      isLoadingSession: false,
      isLoadingAdminSession: false,
      sessionError: null,
      adminSessionStatus: isAdminPanelRole(user.role)
        ? "authorized"
        : "forbidden",
      adminSessionError: null,
    });
    return user;
  },

  register: async (payload) => {
    return registerCustomer(payload);
  },

  verifyRegistrationOtp: async (payload) => {
    const user = await verifyRegistrationOtpService(payload);
    set({
      user,
      isInitialized: true,
      isLoadingSession: false,
      sessionError: null,
      adminSessionStatus: "forbidden",
      adminSessionError: null,
    });
    return user;
  },

  logout: async () => {
    try {
      await logoutCustomer();
    } finally {
      useCheckoutStore.getState().resetCheckoutState();
      useOrderStore.getState().resetOrderState();
      set({
        user: null,
        isInitialized: true,
        isLoadingSession: false,
        isLoadingAdminSession: false,
        sessionError: null,
        adminSessionStatus: "unauthenticated",
        adminSessionError: null,
      });
    }
  },

  logoutAdmin: async () => {
    try {
      await logoutAdminService();
    } finally {
      useCheckoutStore.getState().resetCheckoutState();
      useOrderStore.getState().resetOrderState();
      set({
        user: null,
        isInitialized: true,
        isLoadingSession: false,
        isLoadingAdminSession: false,
        sessionError: null,
        adminSessionStatus: "unauthenticated",
        adminSessionError: null,
      });
    }
  },

  clearUserState: () => {
    useCheckoutStore.getState().resetCheckoutState();
    useOrderStore.getState().resetOrderState();
    set({
      user: null,
      isInitialized: true,
      isLoadingSession: false,
      isLoadingAdminSession: false,
      sessionError: null,
      adminSessionStatus: "unauthenticated",
      adminSessionError: null,
    });
  },
}));
