"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { ArrowRightIcon, LeafIcon } from "@/components/icons/UiIcons";
import { setDoc, serverTimestamp, Timestamp } from "firebase/firestore";
import { userRef } from "@/lib/firestore/paths";
import { useAuthStore } from "@/lib/store/auth-store";
import { calcBudgetAllocation, formatCurrency } from "@/lib/utils";
import { DEFAULT_RATIOS, isValidRatios, type Ratios } from "@/lib/budget";
import CurrencyInput from "@/components/ui/CurrencyInput";
import RatioSliders from "@/components/ui/RatioSliders";

export default function OnboardingPage() {
  const router = useRouter();
  const { user, isLoading, isOnboarded, setProfile } = useAuthStore();
  const [step, setStep] = useState(1);
  const [income, setIncome] = useState("");
  const [ratios, setRatios] = useState<Ratios>(DEFAULT_RATIOS);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!isLoading && !user) {
      router.push("/login");
    } else if (!isLoading && isOnboarded) {
      // Already set up: this page would overwrite the saved profile (and the streak).
      router.replace("/dashboard");
    }
  }, [user, isLoading, isOnboarded, router]);

  const numIncome = parseInt(income || "0", 10) || 0;
  const budget = calcBudgetAllocation(numIncome, ratios);

  const handleSubmit = async () => {
    if (!user || !numIncome) {
      setError("Masukkan pemasukan bulanan");
      return;
    }
    if (!isValidRatios(ratios)) {
      setError("Total rasio harus 100%");
      return;
    }

    setIsSubmitting(true);
    setError("");

    try {
      const data = {
        email: user.email || "",
        name: user.displayName || "Pengguna",
        baseIncome: numIncome,
        ratios,
        gamification: { currentStreak: 0, longestStreak: 0, lastEntryDay: null },
      };

      await setDoc(userRef(user.uid), {
        ...data,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      setProfile({ uid: user.uid, ...data, createdAt: Timestamp.now() });
      router.push("/dashboard");
    } catch {
      setError("Gagal menyimpan data. Coba lagi.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-oat flex items-center justify-center px-4 py-8">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md"
      >
        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-14 h-14 bg-sage rounded-bento-lg mb-4">
            <LeafIcon className="w-7 h-7 text-white" />
          </div>
          <h1 className="text-xl font-bold text-ink">Setup Bulanan</h1>
          <p className="text-sm text-ink-light mt-1">
            Atur pemasukan dan alokasi 50/30/20
          </p>
        </div>

        {/* Step Indicator */}
        <div className="flex items-center justify-center gap-2 mb-8">
          {[1, 2].map((s) => (
            <div
              key={s}
              className={`w-2.5 h-2.5 rounded-full transition-colors ${
                s <= step ? "bg-sage" : "bg-pebble"
              }`}
            />
          ))}
        </div>

        {/* Step 1: Income Input */}
        {step === 1 && (
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="bg-white/80 rounded-bento-lg p-6 border border-pebble/50"
          >
            <h2 className="text-base font-semibold text-ink mb-1">
              Berapa pemasukan bulananmu?
            </h2>
            <p className="text-xs text-ink-light mb-6">
              Masukkan total pemasukan bersih per bulan
            </p>

            <div className="mb-6">
              <label className="block text-xs font-medium text-ink-light mb-2">
                Pemasukan Bulanan (Rp)
              </label>
              <CurrencyInput
                value={income}
                onChange={setIncome}
                placeholder="Contoh: 5.000.000"
                aria-label="Pemasukan bulanan"
                className="py-3 text-lg font-semibold"
              />
            </div>

            {numIncome > 0 && (
              <div className="bg-sage/5 rounded-bento-sm p-4 mb-6">
                <p className="text-xs text-ink-light mb-2">Pembagian otomatis 50/30/20:</p>
                <div className="space-y-1.5">
                  <div className="flex justify-between text-sm">
                    <span className="text-sage">Kebutuhan ({ratios.needs}%)</span>
                    <span className="font-medium">{formatCurrency(budget.needs)}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-terracotta">Keinginan ({ratios.wants}%)</span>
                    <span className="font-medium">{formatCurrency(budget.wants)}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-sage">Tabungan ({ratios.savings}%)</span>
                    <span className="font-medium">{formatCurrency(budget.savings)}</span>
                  </div>
                </div>
              </div>
            )}

            {error && <p className="text-xs text-danger mb-4">{error}</p>}

            <button
              onClick={() => setStep(2)}
              disabled={!income}
              className="w-full flex items-center justify-center gap-2 py-3 bg-sage text-white rounded-bento-sm font-medium text-sm hover:bg-sage-dark transition-colors disabled:opacity-50"
            >
              Lanjutkan
              <ArrowRightIcon className="w-4 h-4" />
            </button>
          </motion.div>
        )}

        {/* Step 2: Ratio Adjustment */}
        {step === 2 && (
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="bg-white/80 rounded-bento-lg p-6 border border-pebble/50"
          >
            <h2 className="text-base font-semibold text-ink mb-1">
              Sesuaikan alokasi
            </h2>
            <p className="text-xs text-ink-light mb-6">
              Geser slider untuk menyesuaikan porsi sesuai kebutuhanmu
            </p>

            <RatioSliders ratios={ratios} income={numIncome} onChange={setRatios} />

            {error && <p className="text-xs text-danger mt-4">{error}</p>}

            <div className="flex gap-3 mt-6">
              <button
                onClick={() => setStep(1)}
                className="flex items-center justify-center gap-2 px-4 py-3 bg-white border border-pebble text-ink rounded-bento-sm font-medium text-sm hover:bg-pebble/50 transition-colors"
              >
                <ArrowRightIcon className="w-4 h-4 [transform:scaleX(-1)]" />
                Kembali
              </button>
              <button
                onClick={handleSubmit}
                disabled={isSubmitting}
                className="flex-1 flex items-center justify-center gap-2 py-3 bg-sage text-white rounded-bento-sm font-medium text-sm hover:bg-sage-dark transition-colors disabled:opacity-50"
              >
                {isSubmitting ? "Menyimpan..." : "Simpan & Mulai"}
                <ArrowRightIcon className="w-4 h-4" />
              </button>
            </div>
          </motion.div>
        )}
      </motion.div>
    </div>
  );
}
