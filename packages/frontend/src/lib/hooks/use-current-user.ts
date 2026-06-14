"use client";

import { useAuthStore } from "@/lib/store/auth-store";

export function useCurrentUser() {
  const user = useAuthStore((state) => state.user);
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const isLoading = !user && !isAuthenticated;

  return {
    user,
    isAuthenticated,
    isLoading,
  };
}
