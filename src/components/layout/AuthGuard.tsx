"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/lib/store/auth-store";

export default function AuthGuard({ children }: { children: React.ReactNode }) {
  const { user, isLoading, isOnboarded } = useAuthStore();
  const router = useRouter();

  useEffect(() => {
    if (!isLoading) {
      if (!user) {
        router.push("/login");
      } else if (!isOnboarded) {
        router.push("/onboarding");
      }
    }
  }, [user, isLoading, isOnboarded, router]);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-oat">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-2 border-sage border-t-transparent rounded-full animate-spin" />
          <p className="text-sm text-ink-light">Memuat...</p>
        </div>
      </div>
    );
  }

  if (!user || !isOnboarded) {
    return null;
  }

  return <>{children}</>;
}
