"use client";

import { useEffect } from "react";
import { useAuthStore } from "@/lib/store/auth-store";

/** Starts the Firebase auth listener once for every route. */
export default function AuthProvider({ children }: { children: React.ReactNode }) {
  const checkAuth = useAuthStore((s) => s.checkAuth);

  useEffect(() => {
    checkAuth();
  }, [checkAuth]);

  return <>{children}</>;
}
