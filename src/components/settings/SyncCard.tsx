"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { CheckIcon, CloudOffIcon, CloudUpIcon } from "@/components/icons/UiIcons";
import { useOnline } from "@/lib/hooks/useOnline";
import { readLastBackup, syncNow } from "@/lib/firestore/sync";
import { useAuthStore } from "@/lib/store/auth-store";
import { useToastStore } from "@/lib/store/toast-store";
import { useTransactionStore } from "@/lib/store/transaction-store";
import { formatDate } from "@/lib/utils";

/** Shows whether everything is safe in the cloud and lets the user push a backup right now. */
export default function SyncCard() {
  const uid = useAuthStore((s) => s.user?.uid);
  const profile = useAuthStore((s) => s.profile);
  const pending = useTransactionStore((s) => s.hasPendingWrites);
  const online = useOnline();
  const push = useToastStore((s) => s.push);

  const [busy, setBusy] = useState(false);
  const [last, setLast] = useState<number | null>(null);

  const profileStamp = profile?.lastBackupAt?.toMillis?.() ?? null;
  useEffect(() => {
    if (!uid) return;
    setLast(Math.max(readLastBackup(uid) ?? 0, profileStamp ?? 0) || null);
  }, [uid, profileStamp]);

  if (!uid) return null;

  const state = !online ? "offline" : pending ? "pending" : "ok";
  const copy = {
    offline: "Sedang offline. Catatan baru tersimpan di perangkat dan dikirim otomatis saat ada sinyal.",
    pending: "Ada catatan yang menunggu dikirim ke cloud.",
    ok: "Semua catatan sudah tersimpan di cloud.",
  }[state];

  const backup = async () => {
    setBusy(true);
    const result = await syncNow(uid);
    setBusy(false);
    if (result.status === "synced") {
      setLast(result.at);
      push("Cadangan selesai. Semua data aman di cloud.");
    } else if (result.status === "offline") {
      push("Belum ada sinyal. Datamu tetap aman di perangkat.", "warn", 3500);
    } else if (result.status === "timeout") {
      push("Koneksi lambat. Pengiriman berlanjut di latar.", "warn", 3500);
    } else {
      push("Pencadangan gagal. Coba lagi sebentar.", "warn", 3500);
    }
  };

  return (
    <motion.section
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.03 }}
      className="rounded-bento-lg border border-pebble/50 bg-white/80 p-6"
    >
      <div className="mb-1 flex items-center gap-2">
        {state === "offline" ? (
          <CloudOffIcon className="h-5 w-5 text-terracotta" />
        ) : state === "pending" ? (
          <CloudUpIcon className="h-5 w-5 text-sage" />
        ) : (
          <CheckIcon className="h-5 w-5 text-sage" />
        )}
        <h2 className="text-sm font-semibold text-ink">Cadangan dan sinkronisasi</h2>
      </div>
      <p className="text-xs leading-relaxed text-ink-light">{copy}</p>
      <p className="mt-1 text-xs text-ink-light">
        {last ? `Cadangan terakhir: ${formatDate(new Date(last), "dd MMM yyyy, HH:mm")}` : "Belum pernah dicadangkan manual."}
      </p>

      <motion.button
        whileTap={{ scale: 0.98 }}
        onClick={backup}
        disabled={busy}
        className="mt-4 flex w-full items-center justify-center gap-2 rounded-bento-sm bg-sage py-2.5 text-sm font-semibold text-white transition-colors hover:bg-sage-dark disabled:opacity-60"
      >
        <CloudUpIcon className="h-5 w-5" />
        {busy ? "Mencadangkan..." : "Cadangkan sekarang"}
      </motion.button>
    </motion.section>
  );
}
