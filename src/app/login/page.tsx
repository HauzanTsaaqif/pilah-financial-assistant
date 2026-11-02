"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { LoginIcon } from "@/components/icons/UiIcons";
import Mascot from "@/components/mascot/Mascot";
import { useAuthStore } from "@/lib/store/auth-store";

export default function LoginPage() {
  const router = useRouter();
  const { user, isOnboarded, isLoading, login, error, clearError } =
    useAuthStore();

  useEffect(() => {
    if (user && isOnboarded) {
      router.push("/dashboard");
    } else if (user && !isOnboarded) {
      router.push("/onboarding");
    }
  }, [user, isOnboarded, router]);

  const handleGoogleLogin = async () => {
    clearError();
    await login();
  };

  return (
    <div className="min-h-screen bg-oat flex items-center justify-center px-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-sm"
      >
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="flex items-end justify-center -space-x-4 mb-2">
            <Mascot character="pria" pose="wave" size={150} />
            <Mascot character="wanita" pose="thumbs" size={150} />
          </div>
          <h1 className="text-2xl font-bold text-ink">Masuk ke Pilah</h1>
          <p className="text-sm text-ink-light mt-1">
            Mulai perjalanan finansial yang tenang
          </p>
        </div>

        {/* Google Login Button */}
        <button
          onClick={handleGoogleLogin}
          disabled={isLoading}
          className="w-full flex items-center justify-center gap-3 px-6 py-3 bg-white border border-pebble rounded-bento-sm text-ink font-medium hover:bg-pebble/50 transition-colors disabled:opacity-50 shadow-sm"
        >
          {isLoading ? (
            <div className="w-5 h-5 border-2 border-sage border-t-transparent rounded-full animate-spin" />
          ) : (
            <LoginIcon className="w-5 h-5" />
          )}
          {isLoading ? "Memproses..." : "Lanjutkan dengan Google"}
        </button>

        {/* Error Message */}
        {error && (
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-xs text-danger text-center mt-4"
          >
            {error}
          </motion.p>
        )}

        {/* Info */}
        <p className="text-xs text-ink-light text-center mt-6 leading-relaxed">
          Dengan masuk, kamu menyetujui Ketentuan Layanan dan Kebijakan Privasi
          kami. Data kamu aman dan tidak akan dibagikan.
        </p>
      </motion.div>
    </div>
  );
}
