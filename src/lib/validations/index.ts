import { z } from "zod";

/**
 * Transaction schema for manual input
 */
export const transactionSchema = z.object({
  type: z.enum(["expense", "income"]),
  category: z.enum(["needs", "wants", "savings"]).nullable(),
  amount: z
    .number({ required_error: "Nominal harus diisi" })
    .positive("Nominal harus lebih dari 0"),
  description: z.string().max(200, "Deskripsi maksimal 200 karakter").optional(),
  date: z.date().optional(),
});

export type TransactionFormData = z.infer<typeof transactionSchema>;

/**
 * Income/Budget setup schema for onboarding
 */
export const budgetSetupSchema = z.object({
  income: z
    .number({ required_error: "Pemasukan harus diisi" })
    .positive("Pemasukan harus lebih dari 0"),
  needsRatio: z.number().min(0).max(100).default(50),
  wantsRatio: z.number().min(0).max(100).default(30),
  savingsRatio: z.number().min(0).max(100).default(20),
});

export type BudgetSetupData = z.infer<typeof budgetSetupSchema>;

/**
 * Quick command input schema
 */
export const quickCommandSchema = z.object({
  input: z
    .string()
    .min(1, "Masukkan perintah keuangan")
    .max(500, "Perintah terlalu panjang"),
});

export type QuickCommandData = z.infer<typeof quickCommandSchema>;
