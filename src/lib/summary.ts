import type { Category, Ratios } from "./budget.ts";

export interface TxLike {
  type: "expense" | "income";
  category: Category | null;
  amount: number;
}

/** What a month adds up to. Stored on `users/{uid}/monthly_summaries/{yyyy-MM}`. */
export interface MonthTotals {
  /** Income transactions recorded this month (the budget itself comes from `baseIncome`). */
  totalIncome: number;
  totalNeeds: number;
  totalWants: number;
  totalSavings: number;
  txCount: number;
}

export const EMPTY_TOTALS: MonthTotals = {
  totalIncome: 0,
  totalNeeds: 0,
  totalWants: 0,
  totalSavings: 0,
  txCount: 0,
};

export function computeTotals(txs: readonly TxLike[]): MonthTotals {
  const t = { ...EMPTY_TOTALS };
  for (const tx of txs) {
    t.txCount += 1;
    if (tx.type === "income") t.totalIncome += tx.amount;
    else if (tx.category === "needs") t.totalNeeds += tx.amount;
    else if (tx.category === "wants") t.totalWants += tx.amount;
    else if (tx.category === "savings") t.totalSavings += tx.amount;
  }
  return t;
}

export const spentOf = (t: MonthTotals): Record<Category, number> => ({
  needs: t.totalNeeds,
  wants: t.totalWants,
  savings: t.totalSavings,
});

export const expenseOf = (t: MonthTotals): number => t.totalNeeds + t.totalWants + t.totalSavings;

/** Budget snapshot saved with a month so later edits to income or ratios do not rewrite history. */
export interface BudgetSnapshot {
  baseIncome: number;
  ratios: Ratios;
}

export const sameTotals = (a: MonthTotals, b: MonthTotals): boolean =>
  a.totalIncome === b.totalIncome &&
  a.totalNeeds === b.totalNeeds &&
  a.totalWants === b.totalWants &&
  a.totalSavings === b.totalSavings &&
  a.txCount === b.txCount;
