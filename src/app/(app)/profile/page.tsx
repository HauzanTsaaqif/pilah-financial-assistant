"use client";

import { useMemo } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { LogOutIcon, UserIcon } from "@/components/icons/UiIcons";
import { SproutIcon } from "@/components/icons/PilahIcons";
import { useAuthStore } from "@/lib/store/auth-store";
import { useTransactionStore } from "@/lib/store/transaction-store";
import { useUIStore } from "@/lib/store/ui-store";
import { calcBudgetAllocation, calcZenScore } from "@/lib/utils";
import { dayKey } from "@/lib/dates";
import { effectiveStreak } from "@/lib/gamification";
import { computeTotals, spentOf } from "@/lib/summary";
import Mascot from "@/components/mascot/Mascot";
import BudgetEditor from "@/components/settings/BudgetEditor";
import SyncCard from "@/components/settings/SyncCard";
import type { MascotCharacter } from "@/components/mascot/mascot-data";

const MASCOT_OPTIONS: { id: MascotCharacter; label: string }[] = [
  { id: "wanita", label: "Sari" },
  { id: "pria", label: "Bima" },
];

export default function ProfilePage() {
  const router = useRouter();
  const { user, profile, logout } = useAuthStore();
  const transactions = useTransactionStore((s) => s.transactions);
  const mascot = useUIStore((s) => s.mascot);
  const setMascot = useUIStore((s) => s.setMascot);

  const handleLogout = async () => {
    await logout();
    router.push("/");
  };

  const zen = useMemo(() => {
    if (!profile) return 100;
    return calcZenScore(calcBudgetAllocation(profile.baseIncome, profile.ratios), spentOf(computeTotals(transactions)));
  }, [profile, transactions]);

  const streak = effectiveStreak(profile?.gamification, dayKey());
  const longest = Math.max(profile?.gamification?.longestStreak ?? 0, streak);

  return (
    <div className="p-4 md:p-6 max-w-5xl mx-auto space-y-4">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <h1 className="text-xl md:text-2xl font-bold text-ink">Profil dan Pengaturan</h1>
      </motion.div>

      {/* one column on phones; two balanced columns on wide screens */}
      <div className="space-y-4 md:block md:space-y-0 md:columns-2 md:gap-4 [&>*]:break-inside-avoid md:[&>*]:mb-4">
          {/* User Info */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white/80 rounded-bento-lg p-6 border border-pebble/50"
          >
            <div className="flex items-center gap-4 mb-5">
              <div className="w-16 h-16 bg-sage/10 rounded-full flex items-center justify-center">
                {user?.photoURL ? (
                  <img
                    src={user.photoURL}
                    alt="Profile"
                    className="w-16 h-16 rounded-full object-cover"
                  />
                ) : (
                  <UserIcon className="w-8 h-8 text-sage" />
                )}
              </div>
              <div className="min-w-0">
                <h2 className="text-lg font-semibold text-ink truncate">
                  {profile?.name || user?.displayName || "Pengguna"}
                </h2>
                <p className="text-sm text-ink-light truncate">
                  {user?.email || "Email tidak tersedia"}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2 text-center">
              <div className="rounded-bento-sm bg-oat p-3">
                <p className="flex items-center justify-center gap-1 text-lg font-bold text-ink">
                  <SproutIcon className="h-5 w-5" />
                  {streak}
                </p>
                <p className="text-[11px] text-ink-light">Streak (hari)</p>
              </div>
              <div className="rounded-bento-sm bg-oat p-3">
                <p className="text-lg font-bold text-ink">{longest}</p>
                <p className="text-[11px] text-ink-light">Terpanjang</p>
              </div>
              <div className="rounded-bento-sm bg-oat p-3">
                <p className="text-lg font-bold text-ink">{zen}</p>
                <p className="text-[11px] text-ink-light">Zen Score</p>
              </div>
            </div>
          </motion.div>

          <BudgetEditor />

          <SyncCard />

          {/* Mascot picker */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.05 }}
            className="bg-white/80 rounded-bento-lg p-6 border border-pebble/50"
          >
            <h2 className="text-sm font-semibold text-ink mb-1">Teman Pilah</h2>
            <p className="text-xs text-ink-light mb-4">
              Pilih maskot yang menemani catatan keuanganmu.
            </p>
            <div className="grid grid-cols-2 gap-3">
              {MASCOT_OPTIONS.map((opt) => {
                const active = mascot === opt.id;
                return (
                  <button
                    key={opt.id}
                    onClick={() => setMascot(opt.id)}
                    aria-pressed={active}
                    className={`flex flex-col items-center gap-2 p-3 rounded-bento border transition-colors ${
                      active
                        ? "border-sage bg-sage/10"
                        : "border-pebble bg-white hover:bg-pebble/30"
                    }`}
                  >
                    <Mascot
                      character={opt.id}
                      pose={active ? "wave" : "calm"}
                      size={96}
                      animated={active}
                    />
                    <span className="text-xs font-medium text-ink">{opt.label}</span>
                  </button>
                );
              })}
            </div>
          </motion.div>
      </div>

      {/* Logout */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
      >
        <button
          onClick={handleLogout}
          className="w-full flex items-center justify-center gap-2 py-3 bg-white border border-pebble rounded-bento-sm text-sm font-medium text-danger hover:bg-danger/5 transition-colors"
        >
          <LogOutIcon className="w-4 h-4" />
          Keluar
        </button>
      </motion.div>

      {/* App Info */}
      <p className="text-xs text-ink-light text-center pt-4">
        Pilah v1.0 - Tenangkan pikiranmu, pilah uangmu.
      </p>
    </div>
  );
}
