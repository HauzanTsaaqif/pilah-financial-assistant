import {
  format,
  startOfMonth,
  endOfMonth,
  parseISO,
  isAfter,
  isBefore,
  differenceInDays,
} from "date-fns";
import { id } from "date-fns/locale";

/**
 * Format currency to Indonesian Rupiah
 */
export const formatCurrency = (amount: number): string => {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
};

/**
 * Format date to Indonesian locale
 */
export const formatDate = (date: Date | string, pattern: string = "dd MMM yyyy"): string => {
  const d = typeof date === "string" ? parseISO(date) : date;
  return format(d, pattern, { locale: id });
};

/**
 * Get current month date range
 */
export const getCurrentMonthRange = () => {
  const now = new Date();
  return {
    start: startOfMonth(now),
    end: endOfMonth(now),
    monthString: format(now, "yyyy-MM"),
    monthName: format(now, "MMMM yyyy", { locale: id }),
  };
};

/**
 * Calculate percentage
 */
export const calcPercentage = (used: number, total: number): number => {
  if (total === 0) return 0;
  return Math.min(Math.round((used / total) * 100), 100);
};

/**
 * Calculate budget allocation based on 50/30/20 rule
 */
export const calcBudgetAllocation = (income: number, ratios: { needs: number; wants: number; savings: number }) => {
  return {
    needs: Math.round(income * (ratios.needs / 100)),
    wants: Math.round(income * (ratios.wants / 100)),
    savings: Math.round(income * (ratios.savings / 100)),
  };
};

/**
 * Parse quick command input using regex
 * Format: "keluar kebutuhan 15000 makan siang, keluar keinginan 25000 kopi susu, masuk 50000 utang andi"
 */
export const parseQuickCommand = (input: string): Array<{
  type: "expense" | "income";
  category: "needs" | "wants" | "savings" | null;
  amount: number;
  description: string;
}> => {
  const results: Array<{
    type: "expense" | "income";
    category: "needs" | "wants" | "savings" | null;
    amount: number;
    description: string;
  }> = [];

  // Split by comma
  const entries = input.split(",").map((e) => e.trim()).filter(Boolean);

  // Regex patterns
  // amounts may carry rupiah dots ("15.000"); they are stripped before parsing
  const expensePattern = /^keluar\s+(kebutuhan|keinginan|tabungan)\s+(\d[\d.]*)\s+(.+)$/i;
  const incomePattern = /^masuk\s+(\d[\d.]*)\s+(.+)$/i;
  const shortExpensePattern = /^(kebutuhan|keinginan|tabungan)\s+(\d[\d.]*)\s+(.+)$/i;

  for (const entry of entries) {
    let match;

    match = entry.match(expensePattern);
    if (match) {
      results.push({
        type: "expense",
        category: match[1].toLowerCase() as "needs" | "wants" | "savings",
        amount: parseInt(match[2].replace(/\./g, ""), 10),
        description: match[3],
      });
      continue;
    }

    match = entry.match(incomePattern);
    if (match) {
      results.push({
        type: "income",
        category: null,
        amount: parseInt(match[1].replace(/\./g, ""), 10),
        description: match[2],
      });
      continue;
    }

    match = entry.match(shortExpensePattern);
    if (match) {
      results.push({
        type: "expense",
        category: match[1].toLowerCase() as "needs" | "wants" | "savings",
        amount: parseInt(match[2].replace(/\./g, ""), 10),
        description: match[3],
      });
      continue;
    }
  }

  return results;
};

/**
 * Calculate Zen Score based on budget adherence.
 * Only overspending needs or wants lowers the score: spending less than the
 * budget, or saving more than planned, is never penalized. Nothing spent yet
 * means a full score.
 */
export const calcZenScore = (
  budget: { needs: number; wants: number; savings: number },
  spent: { needs: number; wants: number; savings: number }
): number => {
  let totalOverspend = 0;

  const categories: Array<"needs" | "wants"> = ["needs", "wants"];
  for (const cat of categories) {
    if (budget[cat] > 0) {
      const usage = (spent[cat] / budget[cat]) * 100;
      if (usage > 100) {
        totalOverspend += usage - 100;
      }
    }
  }

  const score = Math.max(0, Math.min(100, 100 - totalOverspend / 3));
  return Math.round(score);
};

/**
 * Generate a random affirmation message
 */
export const getRandomAffirmation = (): string => {
  const affirmations = [
    "Kamu berhemat dengan baik hari ini, terima kasih sudah peduli pada masa depanmu.",
    "Setiap catatan kecil adalah langkah menuju kebebasan finansial.",
    "Uang yang dikelola dengan baik adalah bentuk cinta pada diri sendiri.",
    "Kamu sudah melakukan yang terbaik hari ini. Tetap tenang dan konsisten.",
    "Mindful spending adalah kunci ketenangan pikiran.",
    "Setiap rupiah yang kamu catat adalah bentuk kesadaran diri.",
    "Konsistensi kecil lebih berharga daripada aksi besar sekali waktu.",
    "Napas dalam-dalam. Keuanganmu aman terkendali.",
    "Kamu tidak perlu sempurna, cukup konsisten.",
    "Hari ini adalah investasi untuk masa depan yang lebih tenang.",
  ];
  return affirmations[Math.floor(Math.random() * affirmations.length)];
};

/**
 * Get streak message based on count
 */
export const getStreakMessage = (streak: number): string => {
  if (streak === 0) return "Mulai catat pengeluaran hari ini!";
  if (streak < 3) return `${streak} hari berturut-turut. Ayo lanjutkan!`;
  if (streak < 7) return `${streak} hari! Kebiasaan baik mulai terbentuk.`;
  if (streak < 14) return `${streak} hari! Luar biasa, kamu semakin konsisten!`;
  if (streak < 30) return `${streak} hari! Disiplinmu sungguh menginspirasi!`;
  return `${streak} hari! Kamu adalah master keuangan!`;
};
