import type { Category } from "./budget.ts";

/** Amount shortcuts in the quick flow. Tapping the same one again adds it again. */
export const AMOUNT_STEPS = [500, 1000, 5000, 10000, 20000, 50000] as const;

export const MAX_AMOUNT = 999_999_999_999;

export type ChipIcon = "bowl" | "home" | "bolt" | "bus" | "cookie" | "gift" | "piggy" | "wallet" | "more";

export interface QuickChip {
  label: string;
  /** Budget pot an expense chip points at; null for income. */
  category: Category | null;
  icon: ChipIcon;
}

export const EXPENSE_CHIPS: readonly QuickChip[] = [
  { label: "Makan", category: "needs", icon: "bowl" },
  { label: "Kost", category: "needs", icon: "home" },
  { label: "Layanan", category: "needs", icon: "bolt" },
  { label: "Transport", category: "needs", icon: "bus" },
  { label: "Cemilan", category: "wants", icon: "cookie" },
  { label: "Hiburan", category: "wants", icon: "gift" },
  { label: "Nabung", category: "savings", icon: "piggy" },
];

export const INCOME_CHIPS: readonly QuickChip[] = [
  { label: "Gaji", category: null, icon: "wallet" },
  { label: "Pemberian", category: null, icon: "gift" },
  { label: "Lainnya", category: null, icon: "more" },
];

export const addStep = (amount: number, step: number): number => Math.min(MAX_AMOUNT, amount + step);

/** 500 -> "500", 1000 -> "1rb", 20000 -> "20rb". */
export const stepLabel = (n: number): string => (n >= 1000 ? `${n / 1000}rb` : String(n));

/** The chip whose label the description equals (case-insensitive), if any. */
export function chipFor(chips: readonly QuickChip[], description: string): QuickChip | undefined {
  const d = description.trim().toLowerCase();
  return d ? chips.find((c) => c.label.toLowerCase() === d) : undefined;
}
