import { NextRequest, NextResponse } from "next/server";
import { adminAuth, adminDb } from "@/lib/firebase/admin";

const CATEGORY_LABEL: Record<string, string> = {
  needs: "Kebutuhan",
  wants: "Keinginan",
  savings: "Tabungan",
};

// Quote every field and neutralize spreadsheet formulas (=, +, -, @).
const csvCell = (value: string | number): string => {
  let text = String(value);
  if (/^[=+\-@\t\r]/.test(text)) text = `'${text}`;
  return `"${text.replace(/"/g, '""')}"`;
};

const parseDate = (value: string | null): Date | null => {
  if (!value) return null;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
};

export async function GET(request: NextRequest) {
  try {
    if (!adminDb || !adminAuth) {
      return NextResponse.json(
        { error: "Firebase Admin not initialized" },
        { status: 500 }
      );
    }

    // The caller proves who they are with a Firebase ID token; the uid comes
    // from the verified token, never from the query string.
    const authHeader = request.headers.get("authorization") || "";
    const token = authHeader.startsWith("Bearer ") ? authHeader.slice(7) : "";
    if (!token) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    let uid: string;
    try {
      uid = (await adminAuth.verifyIdToken(token)).uid;
    } catch {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const startRaw = searchParams.get("startDate");
    const endRaw = searchParams.get("endDate");
    const start = parseDate(startRaw);
    const end = parseDate(endRaw);

    if ((startRaw && !start) || (endRaw && !end)) {
      return NextResponse.json(
        { error: "Invalid startDate or endDate" },
        { status: 400 }
      );
    }

    let query: FirebaseFirestore.Query<FirebaseFirestore.DocumentData> = adminDb
      .collection("users")
      .doc(uid)
      .collection("transactions");

    if (start) query = query.where("date", ">=", start);
    if (end) query = query.where("date", "<=", end);
    query = query.orderBy("date", "asc");

    const snapshot = await query.get();

    const csvRows = [
      ["Tanggal", "Tipe", "Kategori", "Nominal", "Deskripsi"]
        .map(csvCell)
        .join(","),
    ];

    for (const doc of snapshot.docs) {
      const t = doc.data() as {
        date?: { toDate?: () => Date };
        type?: string;
        category?: string | null;
        amount?: number;
        description?: string;
      };
      const date = t.date?.toDate?.()?.toISOString()?.split("T")[0] || "";
      const type = t.type === "expense" ? "Pengeluaran" : "Pemasukan";
      const category = (t.category && CATEGORY_LABEL[t.category]) || "-";

      csvRows.push(
        [date, type, category, t.amount || 0, t.description || ""]
          .map(csvCell)
          .join(",")
      );
    }

    const label = start ? start.toISOString().slice(0, 10) : "semua";

    return new NextResponse("﻿" + csvRows.join("\n"), {
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="pilah-transaksi-${label}.csv"`,
        "Cache-Control": "no-store",
      },
    });
  } catch (error) {
    console.error("Export error:", error);
    return NextResponse.json(
      { error: "Failed to export transactions" },
      { status: 500 }
    );
  }
}
