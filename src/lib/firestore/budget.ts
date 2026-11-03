import { serverTimestamp, updateDoc } from "firebase/firestore";
import { isValidRatios, type Ratios } from "@/lib/budget";
import { userRef } from "./paths";

export interface BudgetInput {
  baseIncome: number;
  ratios: Ratios;
}

/** Validates and writes the monthly income and the 50/30/20 split. Not awaited by the UI (offline-safe). */
export function saveBudget(uid: string, input: BudgetInput): Promise<void> {
  if (!Number.isInteger(input.baseIncome) || input.baseIncome <= 0 || input.baseIncome > 999_999_999_999) {
    return Promise.reject(new Error("Pemasukan tidak valid"));
  }
  if (!isValidRatios(input.ratios)) {
    return Promise.reject(new Error("Total porsi harus 100%"));
  }
  return updateDoc(userRef(uid), {
    baseIncome: input.baseIncome,
    ratios: input.ratios,
    updatedAt: serverTimestamp(),
  });
}
