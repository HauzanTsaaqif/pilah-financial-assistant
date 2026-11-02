"use client";

import { useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { CloseIcon, PenIcon, SparklesIcon } from "@/components/icons/UiIcons";
import { useUIStore } from "@/lib/store/ui-store";
import { useAuthStore } from "@/lib/store/auth-store";
import { useTransactionStore } from "@/lib/store/transaction-store";
import { Timestamp } from "firebase/firestore";
import { parseQuickCommand, formatCurrency } from "@/lib/utils";
import CurrencyInput from "@/components/ui/CurrencyInput";

const CATEGORY_LABEL = { needs: "Kebutuhan", wants: "Keinginan", savings: "Tabungan" } as const;

export default function AddTransactionModal() {
  const { isAddModalOpen, closeAddModal } = useUIStore();
  const { user } = useAuthStore();
  const { addTransaction } = useTransactionStore();

  const [mode, setMode] = useState<"manual" | "quick">("manual");
  const [type, setType] = useState<"expense" | "income">("expense");
  const [category, setCategory] = useState<"needs" | "wants" | "savings">("needs");
  const [amount, setAmount] = useState("");
  const [description, setDescription] = useState("");
  const [quickInput, setQuickInput] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");
  const quickPreview = useMemo(() => parseQuickCommand(quickInput), [quickInput]);

  const resetForm = () => {
    setMode("manual");
    setType("expense");
    setCategory("needs");
    setAmount("");
    setDescription("");
    setQuickInput("");
    setError("");
    setIsSubmitting(false);
  };

  const handleClose = () => {
    resetForm();
    closeAddModal();
  };

  const handleManualSubmit = async () => {
    if (!user || !amount) {
      setError("Nominal harus diisi");
      return;
    }

    const numAmount = parseInt(amount.replace(/\./g, ""), 10);
    if (isNaN(numAmount) || numAmount <= 0) {
      setError("Nominal tidak valid");
      return;
    }

    setIsSubmitting(true);
    setError("");

    try {
      await addTransaction(user.uid, {
        type,
        category: type === "income" ? null : category,
        amount: numAmount,
        description: description || (type === "income" ? "Pemasukan" : category === "needs" ? "Kebutuhan" : category === "wants" ? "Keinginan" : "Tabungan"),
        date: Timestamp.now(),
      });
      handleClose();
    } catch {
      setError("Gagal menyimpan transaksi");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleQuickSubmit = async () => {
    if (!user || !quickInput.trim()) {
      setError("Masukkan perintah keuangan");
      return;
    }

    setIsSubmitting(true);
    setError("");

    try {
      const parsed = parseQuickCommand(quickInput);
      if (parsed.length === 0) {
        setError('Format tidak dikenali. Contoh: "keluar kebutuhan 15000 makan siang, masuk 50000 utang"');
        setIsSubmitting(false);
        return;
      }

      for (const entry of parsed) {
        await addTransaction(user.uid, {
          ...entry,
          date: Timestamp.now(),
        });
      }
      handleClose();
    } catch {
      setError("Gagal menyimpan transaksi");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AnimatePresence>
      {isAddModalOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-end md:items-center justify-center bg-black/30 backdrop-blur-sm"
          onClick={handleClose}
        >
          <motion.div
            initial={{ y: "100%", opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: "100%", opacity: 0 }}
            transition={{ type: "spring", damping: 25, stiffness: 300 }}
            className="bg-oat rounded-t-bento-lg md:rounded-bento-lg w-full max-w-md max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="flex items-center justify-between p-4 border-b border-pebble">
              <h2 className="text-lg font-semibold text-ink">Catat Transaksi</h2>
              <button onClick={handleClose} className="p-1.5 hover:bg-pebble rounded-full transition-colors">
                <CloseIcon className="w-5 h-5 text-ink-light" />
              </button>
            </div>

            {/* Mode Toggle */}
            <div className="flex gap-2 p-4">
              <button
                onClick={() => setMode("manual")}
                className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-bento-sm text-sm font-medium transition-all ${
                  mode === "manual" ? "bg-sage text-white shadow-sm" : "bg-white text-ink-light border border-pebble"
                }`}
              >
                <PenIcon className="w-4 h-4" /> Manual
              </button>
              <button
                onClick={() => setMode("quick")}
                className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-bento-sm text-sm font-medium transition-all ${
                  mode === "quick" ? "bg-sage text-white shadow-sm" : "bg-white text-ink-light border border-pebble"
                }`}
              >
                <SparklesIcon className="w-4 h-4" /> Quick
              </button>
            </div>

            {/* Manual Mode */}
            {mode === "manual" && (
              <div className="px-4 pb-4 space-y-4">
                <div className="flex gap-2">
                  <button
                    onClick={() => setType("expense")}
                    className={`flex-1 py-2 rounded-bento-sm text-sm font-medium transition-all ${
                      type === "expense" ? "bg-terracotta text-white" : "bg-white text-ink-light border border-pebble"
                    }`}
                  >
                    Pengeluaran
                  </button>
                  <button
                    onClick={() => setType("income")}
                    className={`flex-1 py-2 rounded-bento-sm text-sm font-medium transition-all ${
                      type === "income" ? "bg-sage text-white" : "bg-white text-ink-light border border-pebble"
                    }`}
                  >
                    Pemasukan
                  </button>
                </div>

                {type === "expense" && (
                  <div>
                    <label className="block text-xs font-medium text-ink-light mb-1.5">Kategori</label>
                    <div className="flex gap-2">
                      {(["needs", "wants", "savings"] as const).map((cat) => (
                        <button
                          key={cat}
                          onClick={() => setCategory(cat)}
                          className={`flex-1 py-2 rounded-bento-sm text-xs font-medium transition-all ${
                            category === cat
                              ? cat === "needs" ? "bg-sage text-white" : cat === "wants" ? "bg-terracotta text-white" : "bg-sage text-white"
                              : "bg-white text-ink-light border border-pebble"
                          }`}
                        >
                          {cat === "needs" ? "Kebutuhan" : cat === "wants" ? "Keinginan" : "Tabungan"}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                <div>
                  <label className="block text-xs font-medium text-ink-light mb-1.5">Nominal (Rp)</label>
                  <CurrencyInput
                    value={amount}
                    onChange={setAmount}
                    placeholder="0"
                    aria-label="Nominal"
                    className="py-2.5 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-ink-light mb-1.5">Deskripsi (Opsional)</label>
                  <input
                    type="text"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Tambahkan catatan..."
                    className="w-full px-4 py-2.5 bg-white border border-pebble rounded-bento-sm text-ink placeholder:text-ink-light/50 focus:outline-none focus:border-sage transition-colors text-sm"
                  />
                </div>

                {error && <p className="text-xs text-danger">{error}</p>}

                <button
                  onClick={handleManualSubmit}
                  disabled={isSubmitting}
                  className="w-full py-3 bg-sage text-white rounded-bento-sm font-medium text-sm hover:bg-sage-dark transition-colors disabled:opacity-50"
                >
                  {isSubmitting ? "Menyimpan..." : "Simpan"}
                </button>
              </div>
            )}

            {/* Quick Mode */}
            {mode === "quick" && (
              <div className="px-4 pb-4 space-y-4">
                <div>
                  <label className="block text-xs font-medium text-ink-light mb-1.5">Perintah Cepat</label>
                  <textarea
                    value={quickInput}
                    onChange={(e) => setQuickInput(e.target.value)}
                    placeholder={'Contoh:\nkeluar kebutuhan 15000 makan siang,\nkeluar keinginan 25000 kopi susu,\nmasuk 50000 utang andi'}
                    rows={4}
                    className="w-full px-4 py-2.5 bg-white border border-pebble rounded-bento-sm text-ink placeholder:text-ink-light/50 focus:outline-none focus:border-sage transition-colors text-sm resize-none"
                  />
                </div>

                <div className="bg-sage/5 rounded-bento-sm p-3">
                  <p className="text-xs text-ink-light leading-relaxed">
                    <strong>Format:</strong> <br />
                    • Pengeluaran: <code className="text-sage">keluar [kategori] [nominal] [deskripsi]</code>
                    <br />
                    • Pemasukan: <code className="text-sage">masuk [nominal] [deskripsi]</code>
                    <br />
                    • Pisahkan dengan koma untuk multi-entry
                  </p>
                </div>

                {quickPreview.length > 0 && (
                  <div className="space-y-1.5">
                    <p className="text-xs font-medium text-ink-light">
                      Pratinjau ({quickPreview.length})
                    </p>
                    {quickPreview.map((q, i) => (
                      <div
                        key={i}
                        className="flex items-center justify-between gap-3 bg-white border border-pebble rounded-bento-sm px-3 py-2"
                      >
                        <div className="min-w-0">
                          <p className="text-sm text-ink truncate">{q.description}</p>
                          <p className="text-[11px] text-ink-light">
                            {q.category ? CATEGORY_LABEL[q.category] : "Pemasukan"}
                          </p>
                        </div>
                        <span
                          className={`text-sm font-semibold whitespace-nowrap ${
                            q.type === "income" ? "text-sage-dark" : "text-terracotta-dark"
                          }`}
                        >
                          {q.type === "income" ? "+" : "-"}
                          {formatCurrency(q.amount)}
                        </span>
                      </div>
                    ))}
                  </div>
                )}

                {error && <p className="text-xs text-danger">{error}</p>}

                <button
                  onClick={handleQuickSubmit}
                  disabled={isSubmitting}
                  className="w-full py-3 bg-sage text-white rounded-bento-sm font-medium text-sm hover:bg-sage-dark transition-colors disabled:opacity-50"
                >
                  {isSubmitting ? "Memproses..." : "Proses"}
                </button>
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
