"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/lib/store/auth-store";
import { CloudOffIcon } from "@/components/icons/UiIcons";

export default function AuthGuard({ children }: { children: React.ReactNode }) {
  const { user, isLoading, isOnboarded, profileError, retryProfile } = useAuthStore();
  const router = useRouter();

  useEffect(() => {
    if (!isLoading) {
      if (!user) {
        router.push("/login");
      } else if (!isOnboarded && !profileError) {
        router.push("/onboarding");
      }
    }
  }, [user, isLoading, isOnboarded, profileError, router]);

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

  // Signed in, but the profile could not be read (offline with nothing cached yet).
  // Do not send the user to onboarding: that would overwrite their real profile.
  if (user && profileError) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-oat px-6">
        <div className="max-w-xs text-center">
          <CloudOffIcon className="mx-auto mb-3 h-10 w-10 text-terracotta" />
          <h1 className="text-base font-semibold text-ink">Datamu belum bisa dimuat</h1>
          <p className="mt-1 text-sm text-ink-light">
            Sepertinya tidak ada sinyal dan belum ada salinan di perangkat ini. Sambungkan internet lalu coba lagi.
          </p>
          <button
            onClick={() => retryProfile()}
            className="mt-4 rounded-bento-sm bg-sage px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-sage-dark"
          >
            Coba lagi
          </button>
        </div>
      </div>
    );
  }

  if (!user || !isOnboarded) {
    return null;
  }

  return <>{children}</>;
}
