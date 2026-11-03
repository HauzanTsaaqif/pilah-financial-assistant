"use client";

import { useMemo } from "react";
import { motion } from "framer-motion";
import { HomeIcon, PiggyBankIcon, GiftIcon } from "@/components/icons/UiIcons";
import { useAuthStore } from "@/lib/store/auth-store";
import { useTransactionStore } from "@/lib/store/transaction-store";
import BudgetProgressBar from "@/components/ui/BudgetProgressBar";
import ZenScore from "@/components/ui/ZenScore";
import AffirmationCard from "@/components/ui/AffirmationCard";
import TransactionItem from "@/components/ui/TransactionItem";
import Mascot from "@/components/mascot/Mascot";
import { WaveIcon } from "@/components/icons/PilahIcons";
import type { MascotPose } from "@/components/mascot/mascot-data";
import { useUIStore } from "@/lib/store/ui-store";
import { dayKey } from "@/lib/dates";
import { effectiveStreak } from "@/lib/gamification";
import { calcBudgetAllocation, calcZenScore, getStreakMessage, getCurrentMonthRange } from "@/lib/utils";

export default function DashboardPage() {
  const { profile } = useAuthStore();
  const { transactions } = useTransactionStore();
  const { monthName } = getCurrentMonthRange();

  const budget = useMemo(() => {
    if (!profile) return { needs: 0, wants: 0, savings: 0 };
    return calcBudgetAllocation(profile.baseIncome, profile.ratios);
  }, [profile]);

  const spent = useMemo(() => {
    return transactions.reduce(
      (acc, t) => {
        if (t.type === "expense" && t.category) {
          acc[t.category] = (acc[t.category] || 0) + t.amount;
        }
        return acc;
      },
      { needs: 0, wants: 0, savings: 0 } as { needs: number; wants: number; savings: number }
    );
  }, [transactions]);

  const zenScore = useMemo(() => {
    return calcZenScore(budget, spent);
  }, [budget, spent]);

  const mascot = useUIStore((s) => s.mascot);
  const mascotPose: MascotPose =
    transactions.length === 0
      ? "wave"
      : zenScore >= 85
      ? "cheer"
      : zenScore >= 65
      ? "thumbs"
      : zenScore >= 45
      ? "calm"
      : "gentle";

  const todayTransactions = useMemo(() => {
    const today = new Date();
    return transactions.filter((t) => {
      if (!t.date?.toDate) return false;
      const tDate = t.date.toDate();
      return (
        tDate.getDate() === today.getDate() &&
        tDate.getMonth() === today.getMonth() &&
        tDate.getFullYear() === today.getFullYear()
      );
    });
  }, [transactions]);

  // A streak that missed a whole day reads 0 right away, before anything is written.
  const streak = effectiveStreak(profile?.gamification, dayKey());
  const streakMessage = getStreakMessage(streak);

  return (
    <div className="p-4 md:p-6 max-w-5xl mx-auto space-y-4">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center justify-between"
      >
        <div>
          <h1 className="text-xl md:text-2xl font-bold text-ink">
            Halo, {profile?.name?.split(" ")[0] || "Pengguna"}{" "}
            <WaveIcon className="inline-block w-7 h-7 align-[-0.4em]" />
          </h1>
          <p className="text-xs text-ink-light">{monthName}</p>
        </div>
        <div className="text-right">
          <p className="text-xs text-ink-light">Pemasukan</p>
          <p className="text-sm font-semibold text-sage">
            Rp{(profile?.baseIncome || 0).toLocaleString("id-ID")}
          </p>
        </div>
      </motion.div>

      {/* Bento Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        <div className="md:col-span-2 space-y-3">
          <BudgetProgressBar
            label="Kebutuhan"
            spent={spent.needs}
            budget={budget.needs}
            color="#7D9B76"
            icon={<HomeIcon className="w-4 h-4 text-sage" />}
          />
          <BudgetProgressBar
            label="Keinginan"
            spent={spent.wants}
            budget={budget.wants}
            color="#D99B78"
            icon={<GiftIcon className="w-4 h-4 text-terracotta" />}
          />
          <BudgetProgressBar
            label="Tabungan"
            spent={spent.savings}
            budget={budget.savings}
            color="#7D9B76"
            icon={<PiggyBankIcon className="w-4 h-4 text-sage" />}
          />
        </div>

        <div className="space-y-4">
          <ZenScore score={zenScore} streak={streak} streakMessage={streakMessage} />
          <AffirmationCard pose={mascotPose} />
        </div>
      </div>

      {/* Today's Transactions */}
      <div className="bg-white/80 rounded-bento p-4 border border-pebble/50">
        <h2 className="text-sm font-semibold text-ink mb-3">
          Transaksi Hari Ini
        </h2>
        {todayTransactions.length === 0 ? (
          <div className="flex flex-col items-center text-center py-4">
            <Mascot character={mascot} pose="calm" size={120} />
            <p className="text-sm text-ink-light">
              Belum ada transaksi hari ini
            </p>
            <p className="text-xs text-ink-light mt-1">
              Ketuk (+) untuk mencatat pengeluaran
            </p>
          </div>
        ) : (
          <div className="space-y-1">
            {todayTransactions.slice(0, 5).map((t, i) => (
              <TransactionItem key={t.id} transaction={t} index={i} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
