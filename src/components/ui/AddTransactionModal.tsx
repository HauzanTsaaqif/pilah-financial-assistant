"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { CloseIcon } from "@/components/icons/UiIcons";
import QuickAddFlow from "@/components/quick/QuickAddFlow";
import CurrencyInput from "@/components/ui/CurrencyInput";
import { useUIStore, type AddMode } from "@/lib/store/ui-store";
import { useAuthStore } from "@/lib/store/auth-store";
import { useTransactionStore } from "@/lib/store/transaction-store";
import { useToastStore } from "@/lib/store/toast-store";
import { CATEGORY_NAME, type Category } from "@/lib/budget";
import { parseQuickCommand, formatCurrency } from "@/lib/utils";

const EASE = [0.32, 0.72, 0, 1] as const; // iOS sheet curve

const TABS: { id: AddMode; label: string }[] = [
  { id: "quick", label: "Cepat" },
  { id: "manual", label: "Manual" },
  { id: "text", label: "Ketik" },
];

export default function AddTransactionModal() {
  const { isAddModalOpen, addModalMode, closeAddModal } = useUIStore();

  // The sheet mounts fresh on every open, so each session starts from a clean state.
  return (
    <AnimatePresence>
      {isAddModalOpen && <Sheet key="sheet" initialMode={addModalMode ?? "quick"} onClose={closeAddModal} />}
    </AnimatePresence>
  );
}

function Sheet({ initialMode, onClose }: { initialMode: AddMode; onClose: () => void }) {
  const [mode, setMode] = useState<AddMode>(initialMode);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2 }}
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/30 md:items-center"
      onClick={onClose}
    >
      <motion.div
        initial={{ y: "100%" }}
        animate={{ y: 0 }}
        exit={{ y: "100%" }}
        transition={{ duration: 0.3, ease: EASE }}
        role="dialog"
        aria-modal="true"
        aria-label="Catat transaksi"
        className="max-h-[92dvh] w-full max-w-md overflow-y-auto overscroll-contain rounded-t-bento-lg bg-oat md:rounded-bento-lg"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-2 px-4 pb-2 pt-4">
          <div className="relative flex flex-1 rounded-full bg-pebble/60 p-1">
            {TABS.map((t) => (
              <button
                key={t.id}
                onClick={() => setMode(t.id)}
                aria-pressed={mode === t.id}
                className={`relative z-10 flex-1 rounded-full py-1.5 text-sm font-semibold transition-colors ${
                  mode === t.id ? "text-ink" : "text-ink-light"
                }`}
              >
                {mode === t.id && (
                  <motion.span
                    layoutId="add-tab"
                    transition={{ type: "spring", duration: 0.28, bounce: 0 }}
                    className="absolute inset-0 -z-10 rounded-full bg-white shadow-sm"
                  />
                )}
                {t.label}
              </button>
            ))}
          </div>
          <button
            onClick={onClose}
            aria-label="Tutup"
            className="flex h-9 w-9 items-center justify-center rounded-full text-ink-light transition-colors hover:bg-pebble"
          >
            <CloseIcon className="h-5 w-5" />
          </button>
        </div>

        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={mode}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.16, ease: EASE }}
          >
            {mode === "quick" ? (
              <QuickAddFlow onDone={onClose} />
            ) : mode === "manual" ? (
              <ManualForm onDone={onClose} />
            ) : (
              <TextForm onDone={onClose} />
            )}
          </motion.div>
        </AnimatePresence>
      </motion.div>
    </motion.div>
  );
}

function ManualForm({ onDone }: { onDone: () => void }) {
  const uid = useAuthStore((s) => s.user?.uid);
  const addTransactions = useTransactionStore((s) => s.addTransactions);
  const push = useToastStore((s) => s.push);

  const [type, setType] = useState<"expense" | "income">("expense");
  const [category, setCategory] = useState<Category>("needs");
  const [amount, setAmount] = useState("");
  const [description, setDescription] = useState("");
  const [error, setError] = useState("");
  const saving = useRef(false);

  const submit = () => {
    const value = parseInt(amount || "0", 10);
    if (!uid || !value) {
      setError("Nominal harus diisi");
      return;
    }
    if (saving.current) return;
    saving.current = true;
    try {
      addTransactions(uid, [
        {
          type,
          category: type === "income" ? null : category,
          amount: value,
          description: description.trim() || (type === "income" ? "Pemasukan" : CATEGORY_NAME[category]),
        },
      ]);
      push("Tercatat");
      onDone();
    } catch (e) {
      saving.current = false;
      setError(e instanceof Error ? e.message : "Gagal menyimpan transaksi");
    }
  };

  return (
    <div className="space-y-4 px-4 pb-5 pt-2">
      <div className="flex gap-2">
        <button
          onClick={() => setType("expense")}
          className={`flex-1 rounded-bento-sm py-2 text-sm font-medium transition-colors ${
            type === "expense" ? "bg-terracotta text-white" : "border border-pebble bg-white text-ink-light"
          }`}
        >
          Pengeluaran
        </button>
        <button
          onClick={() => setType("income")}
          className={`flex-1 rounded-bento-sm py-2 text-sm font-medium transition-colors ${
            type === "income" ? "bg-sage text-white" : "border border-pebble bg-white text-ink-light"
          }`}
        >
          Pemasukan
        </button>
      </div>

      {type === "expense" && (
        <div>
          <label className="mb-1.5 block text-xs font-medium text-ink-light">Kategori</label>
          <div className="flex gap-2">
            {(["needs", "wants", "savings"] as const).map((cat) => (
              <button
                key={cat}
                onClick={() => setCategory(cat)}
                className={`flex-1 rounded-bento-sm py-2 text-xs font-medium transition-colors ${
                  category === cat
                    ? cat === "wants"
                      ? "bg-terracotta text-white"
                      : "bg-sage text-white"
                    : "border border-pebble bg-white text-ink-light"
                }`}
              >
                {CATEGORY_NAME[cat]}
              </button>
            ))}
          </div>
        </div>
      )}

      <div>
        <label className="mb-1.5 block text-xs font-medium text-ink-light">Nominal (Rp)</label>
        <CurrencyInput value={amount} onChange={setAmount} placeholder="0" aria-label="Nominal" className="py-2.5 text-sm" />
      </div>

      <div>
        <label className="mb-1.5 block text-xs font-medium text-ink-light">Deskripsi (Opsional)</label>
        <input
          type="text"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && submit()}
          maxLength={80}
          placeholder="Tambahkan catatan..."
          className="w-full rounded-bento-sm border border-pebble bg-white px-4 py-2.5 text-sm text-ink placeholder:text-ink-light/50 transition-colors focus:border-sage focus:outline-none"
        />
      </div>

      {error && <p className="text-xs text-danger">{error}</p>}

      <button
        onClick={submit}
        className="w-full rounded-bento-sm bg-sage py-3 text-sm font-medium text-white transition-colors hover:bg-sage-dark"
      >
        Simpan
      </button>
    </div>
  );
}

function TextForm({ onDone }: { onDone: () => void }) {
  const uid = useAuthStore((s) => s.user?.uid);
  const addTransactions = useTransactionStore((s) => s.addTransactions);
  const push = useToastStore((s) => s.push);

  const [input, setInput] = useState("");
  const [error, setError] = useState("");
  const saving = useRef(false);
  const preview = useMemo(() => parseQuickCommand(input), [input]);

  const submit = () => {
    if (!uid || !input.trim()) {
      setError("Masukkan perintah keuangan");
      return;
    }
    if (preview.length === 0) {
      setError('Format tidak dikenali. Contoh: "keluar kebutuhan 15000 makan siang, masuk 50000 utang"');
      return;
    }
    if (saving.current) return;
    saving.current = true;
    try {
      // one atomic batch: all entries are saved, or none
      addTransactions(uid, preview);
      push(preview.length > 1 ? `${preview.length} catatan tersimpan` : "Tercatat");
      onDone();
    } catch (e) {
      saving.current = false;
      setError(e instanceof Error ? e.message : "Gagal menyimpan transaksi");
    }
  };

  return (
    <div className="space-y-4 px-4 pb-5 pt-2">
      <div>
        <label className="mb-1.5 block text-xs font-medium text-ink-light">Perintah</label>
        <textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={"Contoh:\nkeluar kebutuhan 15000 makan siang,\nkeluar keinginan 25000 kopi susu,\nmasuk 50000 utang andi"}
          rows={4}
          className="w-full resize-none rounded-bento-sm border border-pebble bg-white px-4 py-2.5 text-sm text-ink placeholder:text-ink-light/50 transition-colors focus:border-sage focus:outline-none"
        />
      </div>

      <div className="rounded-bento-sm bg-sage/5 p-3">
        <p className="text-xs leading-relaxed text-ink-light">
          <strong>Format:</strong> <br />
          • Pengeluaran: <code className="text-sage">keluar [kategori] [nominal] [deskripsi]</code>
          <br />
          • Pemasukan: <code className="text-sage">masuk [nominal] [deskripsi]</code>
          <br />
          • Pisahkan dengan koma untuk beberapa catatan
        </p>
      </div>

      {preview.length > 0 && (
        <div className="space-y-1.5">
          <p className="text-xs font-medium text-ink-light">Pratinjau ({preview.length})</p>
          {preview.map((q, i) => (
            <div
              key={i}
              className="flex items-center justify-between gap-3 rounded-bento-sm border border-pebble bg-white px-3 py-2"
            >
              <div className="min-w-0">
                <p className="truncate text-sm text-ink">{q.description}</p>
                <p className="text-[11px] text-ink-light">{q.category ? CATEGORY_NAME[q.category] : "Pemasukan"}</p>
              </div>
              <span
                className={`whitespace-nowrap text-sm font-semibold ${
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
        onClick={submit}
        className="w-full rounded-bento-sm bg-sage py-3 text-sm font-medium text-white transition-colors hover:bg-sage-dark"
      >
        Simpan
      </button>
    </div>
  );
}
