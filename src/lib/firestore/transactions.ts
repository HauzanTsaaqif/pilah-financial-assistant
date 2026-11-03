import { Timestamp, deleteDoc, doc, getDocs, limit, query, serverTimestamp, where, writeBatch } from "firebase/firestore";
import { db } from "@/lib/firebase/client";
import { dayKey, monthEnd, monthStart } from "@/lib/dates";
import { nextStreak, type StreakPatch } from "@/lib/gamification";
import type { NewTransaction, Transaction, UserProfile } from "@/lib/types";
import { txCol, userRef } from "./paths";

const MAX_AMOUNT = 999_999_999_999;

export function assertValid(item: NewTransaction): void {
  if (!Number.isInteger(item.amount) || item.amount <= 0 || item.amount > MAX_AMOUNT) {
    throw new Error("Nominal tidak valid");
  }
  if ((item.type === "income") !== (item.category === null)) {
    throw new Error("Kategori tidak sesuai jenis transaksi");
  }
}

/**
 * Saves one or more transactions and, when the day changed, the streak, in ONE atomic batch.
 *
 * The batch is not awaited by the UI: with the offline cache the local snapshot updates at
 * once and the write syncs when there is signal, so saving never blocks on the network.
 * `commit` resolves when the server has the data (or rejects, e.g. on a rules error).
 */
export function saveTransactions(
  uid: string,
  profile: UserProfile,
  items: NewTransaction[]
): { streak: StreakPatch | null; commit: Promise<void> } {
  items.forEach(assertValid);

  const batch = writeBatch(db!);
  const now = Timestamp.now();

  for (const item of items) {
    batch.set(doc(txCol(uid)), {
      type: item.type,
      category: item.category,
      amount: item.amount,
      description: item.description.trim().slice(0, 200),
      date: now,
      createdAt: now,
    });
  }

  // The user document is written at most once per day: only when the streak actually changes.
  const streak = nextStreak(profile.gamification, dayKey());
  if (streak) {
    batch.update(userRef(uid), {
      "gamification.currentStreak": streak.currentStreak,
      "gamification.longestStreak": streak.longestStreak,
      "gamification.lastEntryDay": streak.lastEntryDay,
      updatedAt: serverTimestamp(),
    });
  }

  return { streak, commit: batch.commit() };
}

export function removeTransaction(uid: string, id: string): Promise<void> {
  return deleteDoc(doc(txCol(uid), id));
}

/** All transactions of one month, bounded so a runaway month cannot cost unbounded reads. */
export async function fetchMonthTransactions(uid: string, month: string, max = 1000): Promise<Transaction[]> {
  const snap = await getDocs(
    query(
      txCol(uid),
      where("date", ">=", Timestamp.fromDate(monthStart(month))),
      where("date", "<=", Timestamp.fromDate(monthEnd(month))),
      limit(max)
    )
  );
  return snap.docs.map((d) => ({ id: d.id, ...d.data() })) as Transaction[];
}
