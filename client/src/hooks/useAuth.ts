"use client";

import { useEffect } from "react";
import { useAuthStore } from "@/stores/authStore";

export function useAuthSession() {
  const user = useAuthStore((state) => state.user);
  const isInitialized = useAuthStore((state) => state.isInitialized);
  const isLoadingSession = useAuthStore((state) => state.isLoadingSession);
  const sessionError = useAuthStore((state) => state.sessionError);
  const ensureSession = useAuthStore((state) => state.ensureSession);
  const login = useAuthStore((state) => state.login);
  const register = useAuthStore((state) => state.register);
  const verifyRegistrationOtp = useAuthStore(
    (state) => state.verifyRegistrationOtp,
  );
  const logout = useAuthStore((state) => state.logout);

  useEffect(() => {
    void ensureSession();
  }, [ensureSession]);

  return {
    user,
    isAuthenticated: Boolean(user),
    isInitialized,
    isLoadingSession,
    sessionError,
    refreshSession: () => ensureSession(true),
    login,
    register,
    verifyRegistrationOtp,
    logout,
  };
}

export function useAdminAuthSession() {
  const user = useAuthStore((state) => state.user);
  const adminSessionStatus = useAuthStore((state) => state.adminSessionStatus);
  const isLoadingAdminSession = useAuthStore(
    (state) => state.isLoadingAdminSession,
  );
  const adminSessionError = useAuthStore((state) => state.adminSessionError);
  const ensureAdminSession = useAuthStore((state) => state.ensureAdminSession);
  const loginAdmin = useAuthStore((state) => state.loginAdmin);
  const logoutAdmin = useAuthStore((state) => state.logoutAdmin);

  useEffect(() => {
    void ensureAdminSession(true);
  }, [ensureAdminSession]);

  return {
    user,
    adminSessionStatus,
    isLoadingAdminSession,
    adminSessionError,
    refreshAdminSession: () => ensureAdminSession(true),
    loginAdmin,
    logoutAdmin,
  };
}
