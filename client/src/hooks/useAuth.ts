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
