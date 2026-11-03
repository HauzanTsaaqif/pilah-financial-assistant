import { collection, doc } from "firebase/firestore";
import { db } from "@/lib/firebase/client";

// Every path starts with users/{uid}: one user's data can never share a document or a
// collection with another user's, and the security rules scope access by the same uid.

export const userRef = (uid: string) => doc(db!, "users", uid);
export const txCol = (uid: string) => collection(db!, "users", uid, "transactions");
export const summaryCol = (uid: string) => collection(db!, "users", uid, "monthly_summaries");
/** One summary per month, id = "yyyy-MM": writing a month twice updates it, never duplicates it. */
export const summaryRef = (uid: string, month: string) => doc(db!, "users", uid, "monthly_summaries", month);
