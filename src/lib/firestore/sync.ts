import { enableNetwork, serverTimestamp, updateDoc, waitForPendingWrites } from "firebase/firestore";
import { db } from "@/lib/firebase/client";
import { userRef } from "./paths";

export type SyncResult =
  | { status: "synced"; at: number }
  | { status: "offline" }
  | { status: "timeout" }
  | { status: "error"; message: string };

const TIMEOUT = Symbol("timeout");
const withTimeout = <T,>(p: Promise<T>, ms: number): Promise<T | typeof TIMEOUT> =>
  Promise.race([p, new Promise<typeof TIMEOUT>((r) => setTimeout(() => r(TIMEOUT), ms))]);

const lastBackupKey = (uid: string) => `pilah:lastBackup:${uid}`;

export function readLastBackup(uid: string): number | null {
  try {
    const v = localStorage.getItem(lastBackupKey(uid));
    return v ? Number(v) : null;
  } catch {
    return null;
  }
}

/**
 * "Back up now": reconnects, waits until every queued local write is acknowledged by the cloud,
 * then stamps `lastBackupAt`. Everything written offline is already safe in the local cache;
 * this just makes sure it has reached Firestore.
 */
export async function syncNow(uid: string): Promise<SyncResult> {
  if (typeof navigator !== "undefined" && !navigator.onLine) return { status: "offline" };

  try {
    await enableNetwork(db!);
    if ((await withTimeout(waitForPendingWrites(db!), 20_000)) === TIMEOUT) return { status: "timeout" };

    const stamped = await withTimeout(updateDoc(userRef(uid), { lastBackupAt: serverTimestamp() }), 10_000);
    if (stamped === TIMEOUT) return { status: "timeout" };

    const at = Date.now();
    try {
      localStorage.setItem(lastBackupKey(uid), String(at));
    } catch {
      /* private mode: the stamp on the user document is still saved */
    }
    return { status: "synced", at };
  } catch (error) {
    return { status: "error", message: error instanceof Error ? error.message : "Sinkronisasi gagal" };
  }
}
