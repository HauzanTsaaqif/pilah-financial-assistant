import type { Timestamp } from "firebase/firestore";
import type { Category, Ratios } from "./budget.ts";
import type { Gamification } from "./gamification.ts";

/** `users/{uid}`: one small document per user. Everything else lives in sub-collections under it. */
export interface UserProfile {
  uid: string;
  email: string;
  name: string;
  baseIncome: number;
  ratios: Ratios;
  gamification: Gamification & {
    /** Legacy fields from the first version; not written anymore. */
    zenScore?: number;
    lastEntryDate?: Timestamp | null;
  };
  createdAt: Timestamp;
  updatedAt?: Timestamp;
  lastBackupAt?: Timestamp;
}

/** `users/{uid}/transactions/{autoId}` */
export interface Transaction {
  id?: string;
  type: "expense" | "income";
  category: Category | null;
  amount: number;
  description: string;
  date: Timestamp;
  createdAt: Timestamp;
}

export interface NewTransaction {
  type: "expense" | "income";
  category: Category | null;
  /** Whole rupiah. */
  amount: number;
  description: string;
}
