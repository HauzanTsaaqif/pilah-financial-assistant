"use client";

import { create } from "zustand";
import {
  collection,
  query,
  where,
  orderBy,
  onSnapshot,
  addDoc,
  Timestamp,
  getDocs,
  doc,
  updateDoc,
  deleteDoc,
} from "firebase/firestore";
import { db } from "@/lib/firebase/client";
import { getCurrentMonthRange } from "@/lib/utils";

export interface Transaction {
  id?: string;
  type: "expense" | "income";
  category: "needs" | "wants" | "savings" | null;
  amount: number;
  description: string;
  date: Timestamp;
  createdAt: Timestamp;
}

interface TransactionState {
  transactions: Transaction[];
  isLoading: boolean;
  error: string | null;
  unsubscribe: (() => void) | null;
  subscribeToTransactions: (userId: string) => void;
  addTransaction: (
    userId: string,
    data: Omit<Transaction, "id" | "createdAt">
  ) => Promise<void>;
  updateTransaction: (
    userId: string,
    transactionId: string,
    data: Partial<Transaction>
  ) => Promise<void>;
  deleteTransaction: (userId: string, transactionId: string) => Promise<void>;
  unsubscribeFromTransactions: () => void;
}

export const useTransactionStore = create<TransactionState>((set, get) => ({
  transactions: [],
  isLoading: true,
  error: null,
  unsubscribe: null,

  subscribeToTransactions: (userId: string) => {
    // Unsubscribe previous listener
    const prevUnsub = get().unsubscribe;
    if (prevUnsub) prevUnsub();

    const { start, end } = getCurrentMonthRange();
    const transactionsRef = collection(db!, "users", userId, "transactions");
    const q = query(
      transactionsRef,
      where("date", ">=", Timestamp.fromDate(start)),
      where("date", "<=", Timestamp.fromDate(end)),
      orderBy("date", "desc")
    );

    const unsub = onSnapshot(
      q,
      (snapshot) => {
        const transactions = snapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        })) as Transaction[];
        set({ transactions, isLoading: false, error: null });
      },
      (error) => {
        set({ error: error.message, isLoading: false });
      }
    );

    set({ unsubscribe: unsub });
  },

  addTransaction: async (userId, data) => {
    try {
      const transactionsRef = collection(db!, "users", userId, "transactions");
      await addDoc(transactionsRef, {
        ...data,
        createdAt: Timestamp.now(),
      });
    } catch (error: unknown) {
      const errMsg = error instanceof Error ? error.message : "Failed to add transaction";
      set({ error: errMsg });
      throw error;
    }
  },

  updateTransaction: async (userId, transactionId, data) => {
    try {
      const transactionRef = doc(
        db!,
        "users",
        userId,
        "transactions",
        transactionId
      );
      await updateDoc(transactionRef, data);
    } catch (error: unknown) {
      const errMsg = error instanceof Error ? error.message : "Failed to update transaction";
      set({ error: errMsg });
    }
  },

  deleteTransaction: async (userId, transactionId) => {
    try {
      const transactionRef = doc(
        db!,
        "users",
        userId,
        "transactions",
        transactionId
      );
      await deleteDoc(transactionRef);
    } catch (error: unknown) {
      const errMsg = error instanceof Error ? error.message : "Failed to delete transaction";
      set({ error: errMsg });
    }
  },

  unsubscribeFromTransactions: () => {
    const unsub = get().unsubscribe;
    if (unsub) {
      unsub();
      set({ unsubscribe: null });
    }
  },
}));
