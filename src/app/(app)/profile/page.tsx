"use client";

import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { LeafIcon, LogOutIcon, PercentIcon, TrendingUpIcon, UserIcon, WalletIcon } from "@/components/icons/UiIcons";
import { useAuthStore } from "@/lib/store/auth-store";
import { formatCurrency } from "@/lib/utils";
import { useUIStore } from "@/lib/store/ui-store";
import Mascot from "@/components/mascot/Mascot";
import type { MascotCharacter } from "@/components/mascot/mascot-data";

const MASCOT_OPTIONS: { id: MascotCharacter; label: string }[] = [
  { id: "wanita", label: "Sari" },
  { id: "pria", label: "Bima" },
];

export default function ProfilePage() {
  const router = useRouter();
  const { user, profile, logout } = useAuthStore();
  const mascot = useUIStore((s) => s.mascot);
  const setMascot = useUIStore((s) => s.setMascot);

  const handleLogout = async () => {
    await logout();
    router.push("/");
  };

  const budgetAllocation = profile
    ? {
        needs: Math.round(profile.baseIncome * (profile.ratios.needs / 100)),
        wants: Math.round(profile.baseIncome * (profile.ratios.wants / 100)),
        savings: Math.round(
          profile.baseIncome * (profile.ratios.savings / 100)
        ),
      }
    : null;

  return (
    <div className="p-4 md:p-6 max-w-5xl mx-auto space-y-4">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <h1 className="text-xl md:text-2xl font-bold text-ink">Profil</h1>
      </motion.div>

      {/* User Info */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white/80 rounded-bento-lg p-6 border border-pebble/50"
      >
        <div className="flex items-center gap-4 mb-6">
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
          <div>
            <h2 className="text-lg font-semibold text-ink">
              {profile?.name || user?.displayName || "Pengguna"}
            </h2>
            <p className="text-sm text-ink-light">
              {user?.email || "Email tidak tersedia"}
            </p>
          </div>
        </div>

        <div className="space-y-3">
          <div className="flex items-center gap-3 p-3 bg-oat rounded-bento-sm">
            <WalletIcon className="w-5 h-5 text-sage" />
            <div>
              <p className="text-xs text-ink-light">Pemasukan Bulanan</p>
              <p className="text-sm font-semibold text-ink">
                {formatCurrency(profile?.baseIncome || 0)}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 p-3 bg-oat rounded-bento-sm">
            <PercentIcon className="w-5 h-5 text-sage" />
            <div>
              <p className="text-xs text-ink-light">Alokasi 50/30/20</p>
              <p className="text-sm font-semibold text-ink">
                Kebutuhan {profile?.ratios.needs}% | Keinginan{" "}
                {profile?.ratios.wants}% | Tabungan{" "}
                {profile?.ratios.savings}%
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 p-3 bg-oat rounded-bento-sm">
            <TrendingUpIcon className="w-5 h-5 text-sage" />
            <div>
              <p className="text-xs text-ink-light">Detail Anggaran</p>
              <div className="text-xs text-ink-light space-y-0.5 mt-1">
                <p>Kebutuhan: {formatCurrency(budgetAllocation?.needs || 0)}</p>
                <p>Keinginan: {formatCurrency(budgetAllocation?.wants || 0)}</p>
                <p>Tabungan: {formatCurrency(budgetAllocation?.savings || 0)}</p>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3 p-3 bg-oat rounded-bento-sm">
            <LeafIcon className="w-5 h-5 text-sage" />
            <div>
              <p className="text-xs text-ink-light">Gamifikasi</p>
              <p className="text-sm font-semibold text-ink">
                Streak: {profile?.gamification?.currentStreak || 0} hari | Zen
                Score: {profile?.gamification?.zenScore || 100}
              </p>
            </div>
          </div>
        </div>
      </motion.div>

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
