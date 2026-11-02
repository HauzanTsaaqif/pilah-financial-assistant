import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { transactions, month } = body;

    if (!transactions || !month) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 }
      );
    }

    const groqApiKey = process.env.GROQ_API_KEY;

    if (!groqApiKey) {
      return NextResponse.json({
        insight:
          "Bulan ini kamu sudah mencatat keuangan dengan baik. " +
          "Coba lihat kembali kategori pengeluaran terbesarmu dan pikirkan " +
          "apakah ada yang bisa dioptimalkan untuk bulan depan. " +
          "Terus pertahankan konsistensi mencatat!",
        success: true,
      });
    }

    const totalExpense = transactions
      .filter((t: any) => t.type === "expense")
      .reduce((sum: number, t: any) => sum + t.amount, 0);

    const totalIncome = transactions
      .filter((t: any) => t.type === "income")
      .reduce((sum: number, t: any) => sum + t.amount, 0);

    const prompt = `Berikut adalah ringkasan keuangan bulan ${month}:
- Total Pemasukan: Rp ${totalIncome.toLocaleString("id-ID")}
- Total Pengeluaran: Rp ${totalExpense.toLocaleString("id-ID")}

Beri 1-2 saran spesifik yang dapat ditindaklanjuti dalam Bahasa Indonesia untuk mengelola keuangan lebih baik. Gunakan nada yang mendukung dan tidak menghakimi.`;

    const response = await fetch(
      "https://api.groq.com/openai/v1/chat/completions",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${groqApiKey}`,
        },
        body: JSON.stringify({
          model: "mixtral-8x7b-32768",
          messages: [
            {
              role: "system",
              content:
                "Kamu adalah asisten keuangan yang mendukung, tidak menghakimi, dan memberikan saran praktis dalam Bahasa Indonesia.",
            },
            { role: "user", content: prompt },
          ],
          max_tokens: 200,
          temperature: 0.7,
        }),
      }
    );

    if (!response.ok) {
      throw new Error(`Groq API error: ${response.statusText}`);
    }

    const data = await response.json();
    const insight = data.choices?.[0]?.message?.content || "Tidak ada saran tersedia.";

    return NextResponse.json({ insight, success: true });
  } catch (error) {
    console.error("Monthly insights error:", error);
    return NextResponse.json(
      {
        insight:
          "Maaf, tidak bisa menghasilkan saran saat ini. " +
          "Tetap semangat mencatat keuanganmu!",
        success: false,
      },
      { status: 500 }
    );
  }
}
