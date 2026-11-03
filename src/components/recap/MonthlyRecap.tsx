"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { CheckIcon, SparklesIcon } from "@/components/icons/UiIcons";
import Mascot from "@/components/mascot/Mascot";
import { CATEGORY_NAME, type Category } from "@/lib/budget";
import { dayKey, monthKey, monthLabel, shiftMonth } from "@/lib/dates";
import { effectiveStreak } from "@/lib/gamification";
import { buildFacts, type Insight, type InsightTx } from "@/lib/insights";
import { requestInsight } from "@/lib/insights-client";
import { fetchMonthTransactions } from "@/lib/firestore/transactions";
import { listSummaries, saveInsight, zenFor, type MonthSummaryDoc } from "@/lib/firestore/summary";
import { calcBudgetAllocation } from "@/lib/utils";
import { computeTotals, expenseOf, spentOf, type BudgetSnapshot, type MonthTotals } from "@/lib/summary";
import { useAuthStore } from "@/lib/store/auth-store";
import { useToastStore } from "@/lib/store/toast-store";
import { useTransactionStore } from "@/lib/store/transaction-store";
import { useUIStore } from "@/lib/store/ui-store";
import { formatCurrency } from "@/lib/utils";
import type { Transaction } from "@/lib/types";

const CATS: Category[] = ["needs", "wants", "savings"];
const BAR: Record<Category, string> = { needs: "bg-sage", wants: "bg-terracotta", savings: "bg-sage-dark" };

const toInsightTx = (t: Transaction): InsightTx => ({
  type: t.type,
  category: t.category,
  amount: t.amount,
  description: t.description,
  day: dayKey(t.date.toDate()),
});

interface MonthView {
  id: string;
  current: boolean;
  totals: MonthTotals;
  budget: BudgetSnapshot;
  zen: number;
  insight: Insight | null;
}

/** The "Rekap" tab: one card per month (current first), each with an optional month-end summary. */
export default function MonthlyRecap() {
  const user = useAuthStore((s) => s.user);
  const profile = useAuthStore((s) => s.profile);
  const transactions = useTransactionStore((s) => s.transactions);
  const mascot = useUIStore((s) => s.mascot);
  const push = useToastStore((s) => s.push);

  const [docs, setDocs] = useState<MonthSummaryDoc[] | null>(null);
  const [fresh, setFresh] = useState<Record<string, Insight>>({});
  const [busy, setBusy] = useState<string | null>(null);

  const uid = user?.uid;
  const current = monthKey();

  useEffect(() => {
    if (!uid) return;
    let alive = true;
    listSummaries(uid, 12)
      .then((d) => alive && setDocs(d))
      .catch(() => alive && setDocs([]));
    return () => {
      alive = false;
    };
  }, [uid]);

  const months: MonthView[] = useMemo(() => {
    if (!profile || !docs) return [];
    const live = computeTotals(transactions);
    const liveBudget: BudgetSnapshot = { baseIncome: profile.baseIncome, ratios: profile.ratios };
    const stored = new Map(docs.map((d) => [d.id, d]));

    const list: MonthView[] = [
      {
        id: current,
        current: true,
        totals: live,
        budget: liveBudget,
        zen: zenFor(live, liveBudget),
        insight: fresh[current] ?? stored.get(current)?.aiInsight ?? null,
      },
    ];
    for (const d of docs) {
      if (d.id === current) continue;
      const budget = { baseIncome: d.baseIncome, ratios: d.ratios };
      list.push({
        id: d.id,
        current: false,
        totals: d,
        budget,
        zen: d.finalZenScore ?? zenFor(d, budget),
        insight: fresh[d.id] ?? d.aiInsight ?? null,
      });
    }
    return list;
  }, [profile, docs, transactions, fresh, current]);

  const generate = useCallback(
    async (m: MonthView) => {
      if (!user || !profile) return;
      setBusy(m.id);
      try {
        const txs = m.current ? transactions : await fetchMonthTransactions(user.uid, m.id);
        const prev = docs?.find((d) => d.id === shiftMonth(m.id, -1));
        const facts = buildFacts({
          month: m.id,
          isFinal: !m.current,
          budget: m.budget,
          transactions: txs.map(toInsightTx),
          streak: effectiveStreak(profile.gamification, dayKey()),
          previousExpenseTotal: prev ? expenseOf(prev) : null,
        });
        const insight = await requestInsight(user, facts);
        setFresh((f) => ({ ...f, [m.id]: insight }));
        // keep it in the cloud with the month, so it is written once and read for free afterwards
        saveInsight(user.uid, m.id, computeTotals(txs), m.budget, insight).catch(() =>
          push("Ringkasan belum tersimpan di cloud.", "warn", 3500)
        );
      } catch {
        push("Belum bisa membuat ringkasan. Coba lagi.", "warn", 3500);
      } finally {
        setBusy(null);
      }
    },
    [user, profile, transactions, docs, push]
  );

  if (!docs) {
    return (
      <div className="space-y-3" aria-busy="true">
        {[0, 1].map((i) => (
          <div key={i} className="h-44 animate-pulse rounded-bento bg-white/60" />
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {months.map((m, i) => (
        <motion.article
          key={m.id}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25, delay: Math.min(i, 4) * 0.04, ease: [0.32, 0.72, 0, 1] }}
          className="rounded-bento border border-pebble/50 bg-white/80 p-4"
        >
          <header className="mb-3 flex items-start justify-between gap-3">
            <div>
              <h3 className="text-sm font-semibold text-ink">{monthLabel(m.id)}</h3>
              <p className="text-xs text-ink-light">
                {m.current ? "Bulan berjalan" : "Selesai"} · {m.totals.txCount} transaksi
              </p>
            </div>
            <div className="text-right">
              <p className="text-lg font-bold leading-none text-ink">{m.zen}</p>
              <p className="text-[11px] text-ink-light">Zen Score</p>
            </div>
          </header>

          <dl className="grid grid-cols-2 gap-2 text-xs">
            <div className="rounded-bento-sm bg-oat p-2.5">
              <dt className="text-ink-light">Pengeluaran</dt>
              <dd className="text-sm font-semibold text-terracotta-dark">{formatCurrency(expenseOf(m.totals))}</dd>
            </div>
            <div className="rounded-bento-sm bg-oat p-2.5">
              <dt className="text-ink-light">Pemasukan tercatat</dt>
              <dd className="text-sm font-semibold text-sage-dark">{formatCurrency(m.totals.totalIncome)}</dd>
            </div>
          </dl>

          <div className="mt-3 space-y-2">
            {CATS.map((c) => {
              const budget = calcBudgetAllocation(m.budget.baseIncome, m.budget.ratios)[c];
              const spent = spentOf(m.totals)[c];
              const pct = budget > 0 ? Math.min(100, Math.round((spent / budget) * 100)) : 0;
              const over = c !== "savings" && budget > 0 && spent > budget;
              return (
                <div key={c}>
                  <div className="mb-1 flex justify-between text-[11px] text-ink-light">
                    <span>{CATEGORY_NAME[c]}</span>
                    <span className={over ? "font-semibold text-terracotta-dark" : ""}>
                      {formatCurrency(spent)} / {formatCurrency(budget)}
                    </span>
                  </div>
                  <div className="h-1.5 overflow-hidden rounded-full bg-pebble">
                    <div className={`h-full origin-left rounded-full ${BAR[c]}`} style={{ width: `${pct}%` }} />
                  </div>
                </div>
              );
            })}
          </div>

          <AnimatePresence mode="wait" initial={false}>
            {m.insight ? (
              <motion.div
                key="insight"
                initial={{ opacity: 0, y: 8, filter: "blur(4px)" }}
                animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.25, ease: [0.32, 0.72, 0, 1] }}
                className="mt-4 rounded-bento-sm bg-sage/10 p-3.5"
              >
                <InsightCard insight={m.insight} />
              </motion.div>
            ) : null}
          </AnimatePresence>

          <button
            onClick={() => generate(m)}
            disabled={busy !== null || m.totals.txCount === 0}
            className="mt-3 flex w-full items-center justify-center gap-2 rounded-bento-sm border border-sage/40 bg-white py-2.5 text-sm font-medium text-sage-dark transition-colors hover:bg-sage/10 disabled:opacity-50"
          >
            {busy === m.id ? (
              <>
                <Mascot character={mascot} avatar pose="calm" size={22} follow={false} animated={false} className="rounded-full" />
                Pilah sedang menulis...
              </>
            ) : (
              <>
                <SparklesIcon className="h-4 w-4" />
                {m.insight ? "Buat ulang ringkasan" : m.totals.txCount === 0 ? "Belum ada catatan" : "Buat ringkasan"}
              </>
            )}
          </button>
        </motion.article>
      ))}
    </div>
  );
}

function InsightCard({ insight }: { insight: Insight }) {
  return (
    <div>
      <p className="mb-0.5 text-[11px] font-medium uppercase tracking-wide text-sage-dark">
        {insight.source === "ai" ? "Ringkasan Pilah (AI)" : "Ringkasan Pilah"}
      </p>
      <h4 className="text-sm font-semibold text-ink">{insight.headline}</h4>
      <ul className="mt-2 space-y-1.5">
        {insight.highlights.map((h) => (
          <li key={h} className="flex gap-2 text-xs leading-relaxed text-ink">
            <CheckIcon className="mt-0.5 h-3.5 w-3.5 shrink-0 text-sage" />
            {h}
          </li>
        ))}
      </ul>
      <p className="mb-1 mt-3 text-[11px] font-medium text-ink-light">Untuk minggu depan</p>
      <ul className="space-y-1.5">
        {insight.tips.map((t) => (
          <li key={t} className="rounded-bento-sm bg-white/80 px-3 py-2 text-xs leading-relaxed text-ink">
            {t}
          </li>
        ))}
      </ul>
      <p className="mt-3 text-xs italic text-ink-light">{insight.encouragement}</p>
    </div>
  );
}
