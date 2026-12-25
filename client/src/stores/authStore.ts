import { create } from "zustand";
import { ApiClientError } from "@/lib/apiClient";
import { showErrorToast } from "@/lib/notifications";
import {
  fetchCurrentUser,
  loginCustomer,
  logoutCustomer,
  refreshAuthSession,
  registerCustomer,
  verifyRegistrationOtp as verifyRegistrationOtpService,
} from "@/services/authService";
import { useCheckoutStore } from "@/stores/checkoutStore";
import { useOrderStore } from "@/stores/orderStore";
import type {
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
  ensureSession: (force?: boolean) => Promise<AuthUser | null>;
  login: (payload: LoginPayload) => Promise<AuthUser>;
  register: (payload: RegisterPayload) => Promise<RegistrationOtpChallengeResult>;
  verifyRegistrationOtp: (
    payload: VerifyRegistrationOtpPayload,
  ) => Promise<AuthUser>;
  logout: () => Promise<void>;
  clearUserState: () => void;
}

let inFlightSessionRequest: Promise<AuthUser | null> | null = null;

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  isInitialized: false,
  isLoadingSession: false,
  sessionError: null,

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
        });
        return null;
      } finally {
        inFlightSessionRequest = null;
      }
    })();

    return inFlightSessionRequest;
  },

  login: async (payload) => {
    const user = await loginCustomer(payload);
    set({
      user,
      isInitialized: true,
      isLoadingSession: false,
      sessionError: null,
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
        sessionError: null,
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
      sessionError: null,
    });
  },
}));
