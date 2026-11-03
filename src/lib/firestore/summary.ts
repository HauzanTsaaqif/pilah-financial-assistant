import { getDoc, getDocs, limit, orderBy, query, serverTimestamp, setDoc, documentId, Timestamp } from "firebase/firestore";
import { shiftMonth, monthKey, monthLabel } from "@/lib/dates";
import { calcBudgetAllocation, calcZenScore } from "@/lib/utils";
import { computeTotals, spentOf, type BudgetSnapshot, type MonthTotals } from "@/lib/summary";
import type { Insight } from "@/lib/insights";
import type { UserProfile } from "@/lib/types";
import { fetchMonthTransactions } from "./transactions";
import { summaryCol, summaryRef } from "./paths";

/** `users/{uid}/monthly_summaries/{yyyy-MM}` */
export interface MonthSummaryDoc extends MonthTotals {
  /** Document id. */
  id: string;
  month: string;
  monthLabel: string;
  /** Budget as it was for that month; later edits to income or ratios do not rewrite history. */
  baseIncome: number;
  ratios: BudgetSnapshot["ratios"];
  /** true once the month is over and its numbers are final. */
  closed?: boolean;
  finalZenScore?: number;
  aiInsight?: Insight | null;
  updatedAt?: Timestamp;
}

export const zenFor = (totals: MonthTotals, budget: BudgetSnapshot): number =>
  calcZenScore(calcBudgetAllocation(budget.baseIncome, budget.ratios), spentOf(totals));

/**
 * Upserts a month summary under its fixed id (merge), so repeated writes update one document.
 * `closed` / `aiInsight` are only touched when passed.
 */
export function writeMonthSummary(
  uid: string,
  month: string,
  totals: MonthTotals,
  budget: BudgetSnapshot,
  extra: { closed?: boolean; aiInsight?: Insight } = {}
): Promise<void> {
  return setDoc(
    summaryRef(uid, month),
    {
      month,
      monthLabel: monthLabel(month),
      ...totals,
      baseIncome: budget.baseIncome,
      ratios: budget.ratios,
      finalZenScore: zenFor(totals, budget),
      ...extra,
      updatedAt: serverTimestamp(),
    },
    { merge: true }
  );
}

/** Newest first. One read per month document, no scanning of transactions. */
export async function listSummaries(uid: string, count = 12): Promise<MonthSummaryDoc[]> {
  const snap = await getDocs(query(summaryCol(uid), orderBy(documentId(), "desc"), limit(count)));
  return snap.docs.map((d) => ({ id: d.id, ...d.data() })) as MonthSummaryDoc[];
}

/**
 * Closes the last two finished months: recomputes them once from their transactions and marks
 * them `closed`, which also covers months logged before summaries existed. Cheap when there is
 * nothing to do (two single-document reads); callers run it at most once a day.
 */
export async function rollupPastMonths(uid: string, profile: UserProfile): Promise<number> {
  const current = monthKey();
  let closed = 0;

  for (const month of [shiftMonth(current, -1), shiftMonth(current, -2)]) {
    const existing = await getDoc(summaryRef(uid, month));
    const data = existing.exists() ? (existing.data() as MonthSummaryDoc) : null;
    if (data?.closed) continue;

    const txs = await fetchMonthTransactions(uid, month);
    if (txs.length === 0 && !data) continue;

    const budget: BudgetSnapshot = data
      ? { baseIncome: data.baseIncome, ratios: data.ratios }
      : { baseIncome: profile.baseIncome, ratios: profile.ratios };
    await writeMonthSummary(uid, month, computeTotals(txs), budget, { closed: true });
    closed += 1;
  }
  return closed;
}

export function saveInsight(
  uid: string,
  month: string,
  totals: MonthTotals,
  budget: BudgetSnapshot,
  insight: Insight
): Promise<void> {
  return writeMonthSummary(uid, month, totals, budget, { aiInsight: insight });
}
