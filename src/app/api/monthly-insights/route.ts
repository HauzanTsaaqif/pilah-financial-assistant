import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { adminAuth } from "@/lib/firebase/admin";
import { monthLabel } from "@/lib/dates";
import { buildPrompt, cleanLabel, localInsight, parseInsight, type InsightFacts } from "@/lib/insights";

export const runtime = "nodejs";
export const maxDuration = 30;

const DEFAULT_MODEL = "llama-3.3-70b-versatile";
const GROQ_URL = "https://api.groq.com/openai/v1/chat/completions";
const MAX_BODY_BYTES = 12_000;
const UPSTREAM_TIMEOUT_MS = 20_000;

// A few calls per hour per user is plenty (the app saves each month's summary). Per server
// instance, so it is a courtesy limit, not a hard guarantee.
const WINDOW_MS = 60 * 60 * 1000;
const MAX_PER_WINDOW = 6;
const calls = new Map<string, number[]>();

function rateLimited(uid: string): boolean {
  const now = Date.now();
  const recent = (calls.get(uid) ?? []).filter((t) => now - t < WINDOW_MS);
  if (recent.length >= MAX_PER_WINDOW) {
    calls.set(uid, recent);
    return true;
  }
  recent.push(now);
  calls.set(uid, recent);
  return false;
}

const money = z.number().int().min(0).max(1_000_000_000_000);
const pct = z.number().min(-1000).max(100_000);
const cat = z.enum(["needs", "wants", "savings"]);
const pots = z.object({ needs: money, wants: money, savings: money });
const pctPots = z.object({ needs: pct, wants: pct, savings: pct });

const factsSchema = z.object({
  month: z.string().regex(/^\d{4}-(0[1-9]|1[0-2])$/),
  isFinal: z.boolean(),
  baseIncome: money,
  budget: pots,
  spent: pots,
  usagePct: pctPots,
  incomeRecorded: money,
  expenseTotal: money,
  savingsRatePct: pct,
  txCount: z.number().int().min(0).max(100_000),
  activeDays: z.number().int().min(0).max(31),
  daysInMonth: z.number().int().min(28).max(31),
  topExpenses: z
    .array(z.object({ label: z.string().max(60), total: money, count: z.number().int().min(1).max(100_000), category: cat.nullable() }))
    .max(5),
  biggest: z.object({ label: z.string().max(60), amount: money, category: cat.nullable() }).nullable(),
  streak: z.number().int().min(0).max(10_000),
  prev: z.object({ expenseTotal: money, deltaPct: pct }).nullable(),
});

const json = (body: unknown, status = 200) =>
  NextResponse.json(body, { status, headers: { "Cache-Control": "no-store" } });

export async function POST(request: NextRequest) {
  // 1. who is asking: only signed-in users may spend the AI quota
  if (!adminAuth) return json({ error: "server-not-configured" }, 503);
  const token = (request.headers.get("authorization") || "").replace(/^Bearer /, "");
  if (!token) return json({ error: "unauthorized" }, 401);

  let uid: string;
  try {
    uid = (await adminAuth.verifyIdToken(token)).uid;
  } catch {
    return json({ error: "unauthorized" }, 401);
  }
  if (rateLimited(uid)) return json({ error: "rate-limited" }, 429);

  // 2. a small, validated payload: only the month's aggregates, never raw transactions
  const raw = await request.text();
  if (raw.length > MAX_BODY_BYTES) return json({ error: "payload-too-large" }, 413);

  let parsed;
  try {
    parsed = factsSchema.safeParse(JSON.parse(raw)?.facts);
  } catch {
    return json({ error: "invalid-json" }, 400);
  }
  if (!parsed.success) return json({ error: "invalid-facts" }, 400);

  // text that came from the user is re-cleaned on the server before it reaches a prompt
  const f = parsed.data;
  const facts: InsightFacts = {
    ...f,
    monthLabel: monthLabel(f.month),
    topExpenses: f.topExpenses.map((t) => ({ ...t, label: cleanLabel(t.label) })),
    biggest: f.biggest ? { ...f.biggest, label: cleanLabel(f.biggest.label) } : null,
  };

  // 3. no key yet (or any failure): the rule-based summary keeps the feature working
  const key = process.env.GROQ_API_KEY;
  if (!key) return json({ insight: localInsight(facts), source: "local", reason: "no-key" });

  const model = process.env.GROQ_MODEL || DEFAULT_MODEL;
  const { system, user } = buildPrompt(facts);
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), UPSTREAM_TIMEOUT_MS);

  try {
    const res = await fetch(GROQ_URL, {
      method: "POST",
      signal: controller.signal,
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${key}` },
      body: JSON.stringify({
        model,
        messages: [
          { role: "system", content: system },
          { role: "user", content: user },
        ],
        temperature: 0.4,
        max_tokens: 600,
        response_format: { type: "json_object" },
      }),
    });
    if (!res.ok) {
      console.error("Groq error", res.status);
      return json({ insight: localInsight(facts), source: "local", reason: `upstream-${res.status}` });
    }

    const data = await res.json();
    const content: unknown = data?.choices?.[0]?.message?.content;
    const insight = typeof content === "string" ? parseInsight(JSON.parse(content), model) : null;
    if (!insight) return json({ insight: localInsight(facts), source: "local", reason: "invalid-output" });

    return json({ insight, source: "ai", model });
  } catch (error) {
    const reason = error instanceof Error && error.name === "AbortError" ? "timeout" : "upstream-failed";
    console.error("Monthly insights error:", reason);
    return json({ insight: localInsight(facts), source: "local", reason });
  } finally {
    clearTimeout(timer);
  }
}
