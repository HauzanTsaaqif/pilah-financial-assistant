"use client";

import { useEffect } from "react";
import { useAuthStore } from "@/lib/store/auth-store";
import { useTransactionStore } from "@/lib/store/transaction-store";
import { dayKey, monthKey } from "@/lib/dates";
import { computeTotals } from "@/lib/summary";
import { writeMonthSummary, rollupPastMonths } from "@/lib/firestore/summary";
import { useOnline } from "./useOnline";

const safeGet = (k: string) => {
  try {
    return localStorage.getItem(k);
  } catch {
    return null;
  }
};
const safeSet = (k: string, v: string) => {
  try {
    localStorage.setItem(k, v);
  } catch {
    /* private mode: worst case the write is repeated, and it is idempotent */
  }
};

/**
 * Keeps `monthly_summaries` in step with the transactions, without extra reads:
 *
 * 1. The current month's summary is rebuilt from the transactions the app already holds and
 *    written (debounced) only when the numbers actually changed since the last write.
 *    It is skipped while the snapshot comes from the local cache alone, so a partial cache
 *    can never overwrite the cloud copy with wrong totals.
 * 2. Once a day (online, server-confirmed) the last two finished months are closed.
 */
export function useBackgroundSync(): void {
  const uid = useAuthStore((s) => s.user?.uid);
  const profile = useAuthStore((s) => s.profile);
  const transactions = useTransactionStore((s) => s.transactions);
  const isLoading = useTransactionStore((s) => s.isLoading);
  const fromCache = useTransactionStore((s) => s.fromCache);
  const online = useOnline();

  const baseIncome = profile?.baseIncome;
  const ratiosSig = profile ? `${profile.ratios.needs}/${profile.ratios.wants}/${profile.ratios.savings}` : "";

  useEffect(() => {
    if (!uid || baseIncome === undefined || !ratiosSig || isLoading || fromCache) return;

    const month = monthKey();
    const totals = computeTotals(transactions);
    const sig = JSON.stringify([totals, baseIncome, ratiosSig]);
    const stored = `pilah:summary:${uid}:${month}`;
    const last = safeGet(stored);

    if (last === sig) return;
    if (totals.txCount === 0 && last === null) return; // nothing to record yet

    const timer = setTimeout(() => {
      const [needs, wants, savings] = ratiosSig.split("/").map(Number);
      writeMonthSummary(uid, month, totals, { baseIncome, ratios: { needs, wants, savings } })
        .then(() => safeSet(stored, sig))
        .catch(() => {});
    }, 1500);
    return () => clearTimeout(timer);
  }, [uid, baseIncome, ratiosSig, transactions, isLoading, fromCache]);

  useEffect(() => {
    if (!uid || !profile || !online || isLoading || fromCache) return;
    const stored = `pilah:rollup:${uid}`;
    const today = dayKey();
    if (safeGet(stored) === today) return;

    rollupPastMonths(uid, profile)
      .then(() => safeSet(stored, today))
      .catch(() => {});
    // run when the session becomes ready or connectivity returns, not on every profile change
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [uid, !!profile, online, isLoading, fromCache]);
}
