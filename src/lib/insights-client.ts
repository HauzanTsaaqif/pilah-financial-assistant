import type { User } from "firebase/auth";
import { localInsight, type Insight, type InsightFacts } from "./insights.ts";

const isInsight = (v: unknown): v is Insight => {
  if (!v || typeof v !== "object") return false;
  const i = v as Record<string, unknown>;
  return (
    typeof i.headline === "string" &&
    Array.isArray(i.highlights) &&
    Array.isArray(i.tips) &&
    typeof i.encouragement === "string" &&
    (i.source === "ai" || i.source === "local")
  );
};

/**
 * Asks the server for a month-end summary. Any problem (offline, no AI key, timeout, bad
 * answer) falls back to the rule-based summary built from the same facts, so this never fails.
 */
export async function requestInsight(user: User, facts: InsightFacts): Promise<Insight> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 25_000);
  try {
    const token = await user.getIdToken();
    const res = await fetch("/api/monthly-insights", {
      method: "POST",
      signal: controller.signal,
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      body: JSON.stringify({ facts }),
    });
    if (!res.ok) throw new Error(String(res.status));
    const data = await res.json();
    if (isInsight(data?.insight)) return data.insight;
    throw new Error("bad-shape");
  } catch {
    return localInsight(facts);
  } finally {
    clearTimeout(timer);
  }
}
