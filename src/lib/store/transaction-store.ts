"use client";

import { create } from "zustand";
import { onSnapshot, orderBy, query, Timestamp, where } from "firebase/firestore";
import { getCurrentMonthRange } from "@/lib/utils";
import { removeTransaction, saveTransactions } from "@/lib/firestore/transactions";
import { txCol } from "@/lib/firestore/paths";
import type { StreakPatch } from "@/lib/gamification";
import type { NewTransaction, Transaction } from "@/lib/types";
import { useAuthStore } from "./auth-store";
import { useToastStore } from "./toast-store";

export type { Transaction } from "@/lib/types";

interface TransactionState {
  transactions: Transaction[];
  isLoading: boolean;
  error: string | null;
  /** The snapshot came from the local cache only (offline, or the server has not answered yet). */
  fromCache: boolean;
  /** Some local writes have not reached the cloud yet. */
  hasPendingWrites: boolean;
  unsubscribe: (() => void) | null;
  subscribeToTransactions: (userId: string) => void;
  /** Saves instantly into the local cache; the cloud write follows. Returns the new streak, if it changed. */
  addTransactions: (userId: string, items: NewTransaction[]) => StreakPatch | null;
  deleteTransaction: (userId: string, transactionId: string) => void;
  unsubscribeFromTransactions: () => void;
}

const reportFailure = (message: string) => (error: unknown) => {
  const text = error instanceof Error ? error.message : message;
  useTransactionStore.setState({ error: text });
  useToastStore.getState().push(message, "warn", 4000);
};

export const useTransactionStore = create<TransactionState>((set, get) => ({
  transactions: [],
  isLoading: true,
  error: null,
  fromCache: true,
  hasPendingWrites: false,
  unsubscribe: null,

  subscribeToTransactions: (userId: string) => {
    // Unsubscribe previous listener
    const prevUnsub = get().unsubscribe;
    if (prevUnsub) prevUnsub();
    set({ isLoading: true });

    // Only the current month is listened to: bounded reads, and the dashboard needs nothing older.
    const { start, end } = getCurrentMonthRange();
    const q = query(
      txCol(userId),
      where("date", ">=", Timestamp.fromDate(start)),
      where("date", "<=", Timestamp.fromDate(end)),
      orderBy("date", "desc")
    );

    const unsub = onSnapshot(
      q,
      { includeMetadataChanges: true },
      (snapshot) => {
        const flags = {
          fromCache: snapshot.metadata.fromCache,
          hasPendingWrites: snapshot.metadata.hasPendingWrites,
        };
        // A metadata-only change (e.g. "now confirmed by the server") must not rebuild the list.
        if (!get().isLoading && snapshot.docChanges().length === 0) {
          set(flags);
          return;
        }
        const transactions = snapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        })) as Transaction[];
        set({ transactions, isLoading: false, error: null, ...flags });
      },
      (error) => {
        set({ error: error.message, isLoading: false });
      }
    );

    set({ unsubscribe: unsub });
  },

  addTransactions: (userId, items) => {
    const profile = useAuthStore.getState().profile;
    if (!profile) throw new Error("Profil belum siap");

    const { streak, commit } = saveTransactions(userId, profile, items);
    commit.catch(reportFailure("Catatan belum tersimpan di cloud. Coba lagi nanti."));

    if (streak) {
      useAuthStore.getState().patchProfile({
        gamification: { ...profile.gamification, ...streak },
      });
    }
    return streak;
  },

  deleteTransaction: (userId, transactionId) => {
    removeTransaction(userId, transactionId).catch(reportFailure("Catatan belum terhapus. Coba lagi."));
  },

  unsubscribeFromTransactions: () => {
    const unsub = get().unsubscribe;
    if (unsub) {
      unsub();
      set({ unsubscribe: null });
    }
  },
}));
