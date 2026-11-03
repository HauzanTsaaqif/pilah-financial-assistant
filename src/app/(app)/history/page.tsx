"use client";

import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { CalendarIcon, DownloadIcon } from "@/components/icons/UiIcons";
import { useTransactionStore } from "@/lib/store/transaction-store";
import { useAuthStore } from "@/lib/store/auth-store";
import TransactionItem from "@/components/ui/TransactionItem";
import MonthlyRecap from "@/components/recap/MonthlyRecap";
import { formatDate, getCurrentMonthRange } from "@/lib/utils";

export default function HistoryPage() {
  const { transactions } = useTransactionStore();
  const { monthName } = getCurrentMonthRange();
  const { user } = useAuthStore();
  const [tab, setTab] = useState<"list" | "recap">("list");
  const [filter, setFilter] = useState<"all" | "expense" | "income">("all");
  const [isExporting, setIsExporting] = useState(false);
  const [exportError, setExportError] = useState("");

  const handleExport = async () => {
    if (!user || isExporting) return;
    setIsExporting(true);
    setExportError("");
    try {
      const token = await user.getIdToken();
      const { start, end, monthString } = getCurrentMonthRange();
      const params = new URLSearchParams({
        startDate: start.toISOString(),
        endDate: end.toISOString(),
      });
      const res = await fetch(`/api/export?${params}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error(String(res.status));

      const url = URL.createObjectURL(await res.blob());
      const link = document.createElement("a");
      link.href = url;
      link.download = `pilah-transaksi-${monthString}.csv`;
      link.click();
      URL.revokeObjectURL(url);
    } catch {
      setExportError("Gagal mengekspor data. Coba lagi.");
    } finally {
      setIsExporting(false);
    }
  };

  const filteredTransactions = useMemo(() => {
    if (filter === "all") return transactions;
    return transactions.filter((t) => t.type === filter);
  }, [transactions, filter]);

  const totalExpense = useMemo(() => {
    return transactions
      .filter((t) => t.type === "expense")
      .reduce((sum, t) => sum + t.amount, 0);
  }, [transactions]);

  const totalIncome = useMemo(() => {
    return transactions
      .filter((t) => t.type === "income")
      .reduce((sum, t) => sum + t.amount, 0);
  }, [transactions]);

  return (
    <div className="p-4 md:p-6 max-w-5xl mx-auto space-y-4">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center justify-between"
      >
        <div>
          <h1 className="text-xl md:text-2xl font-bold text-ink">Riwayat</h1>
          <p className="text-xs text-ink-light">{monthName}</p>
        </div>
        <button
          onClick={handleExport}
          disabled={isExporting}
          className="flex items-center gap-1.5 px-3 py-1.5 bg-white border border-pebble rounded-bento-sm text-xs font-medium text-ink-light hover:bg-pebble/50 transition-colors disabled:opacity-50"
        >
          <DownloadIcon className="w-3.5 h-3.5" />
          {isExporting ? "Mengekspor..." : "Export"}
        </button>
      </motion.div>
      {exportError && <p className="text-xs text-danger">{exportError}</p>}

      {/* Tabs */}
      <div className="relative flex rounded-full bg-pebble/60 p-1">
        {([
          ["list", "Transaksi"],
          ["recap", "Rekap bulanan"],
        ] as const).map(([id, label]) => (
          <button
            key={id}
            onClick={() => setTab(id)}
            aria-pressed={tab === id}
            className={`relative z-10 flex-1 rounded-full py-1.5 text-sm font-semibold transition-colors ${
              tab === id ? "text-ink" : "text-ink-light"
            }`}
          >
            {tab === id && (
              <motion.span
                layoutId="history-tab"
                transition={{ type: "spring", duration: 0.28, bounce: 0 }}
                className="absolute inset-0 -z-10 rounded-full bg-white shadow-sm"
              />
            )}
            {label}
          </button>
        ))}
      </div>

      {tab === "recap" ? (
        <MonthlyRecap />
      ) : (
        <>
      {/* Summary */}
      <div className="grid grid-cols-2 gap-3">
        <div className="bg-white/80 rounded-bento p-4 border border-pebble/50">
          <p className="text-xs text-ink-light mb-1">Total Pengeluaran</p>
          <p className="text-lg font-bold text-terracotta-dark">
            Rp{totalExpense.toLocaleString("id-ID")}
          </p>
        </div>
        <div className="bg-white/80 rounded-bento p-4 border border-pebble/50">
          <p className="text-xs text-ink-light mb-1">Total Pemasukan</p>
          <p className="text-lg font-bold text-sage-dark">
            Rp{totalIncome.toLocaleString("id-ID")}
          </p>
        </div>
      </div>

      {/* Filter */}
      <div className="flex gap-2">
        {(["all", "expense", "income"] as const).map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`px-4 py-1.5 rounded-bento-sm text-xs font-medium transition-all ${
              filter === f
                ? "bg-sage text-white"
                : "bg-white text-ink-light border border-pebble hover:bg-pebble/50"
            }`}
          >
            {f === "all" ? "Semua" : f === "expense" ? "Pengeluaran" : "Pemasukan"}
          </button>
        ))}
      </div>

      {/* Transaction List */}
      <div className="bg-white/80 rounded-bento p-4 border border-pebble/50">
        {filteredTransactions.length === 0 ? (
          <div className="text-center py-8">
            <CalendarIcon className="w-8 h-8 text-pebble-dark mx-auto mb-2" />
            <p className="text-sm text-ink-light">Belum ada transaksi</p>
          </div>
        ) : (
          <div className="space-y-1">
            {filteredTransactions.map((t, i) => (
              <TransactionItem key={t.id} transaction={t} index={i} />
            ))}
          </div>
        )}
      </div>
        </>
      )}
    </div>
  );
}
