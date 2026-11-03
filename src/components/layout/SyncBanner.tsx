"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { CheckIcon, CloudIcon, CloudOffIcon } from "@/components/icons/UiIcons";
import { useOnline } from "@/lib/hooks/useOnline";
import { useTransactionStore } from "@/lib/store/transaction-store";

type View = "offline" | "syncing" | "done" | null;

const COPY: Record<Exclude<View, null>, string> = {
  offline: "Mode offline. Catatanmu aman di perangkat dan tersinkron otomatis saat ada sinyal.",
  syncing: "Menyinkronkan ke cloud...",
  done: "Semua catatan tersimpan di cloud.",
};

/** A small pill under the top edge: shown when offline, while syncing, and briefly when done. */
export default function SyncBanner() {
  const online = useOnline();
  const pending = useTransactionStore((s) => s.hasPendingWrites);
  const [showDone, setShowDone] = useState(false);
  const wasBehind = useRef(false);

  const behind = !online || pending;

  useEffect(() => {
    if (behind) {
      wasBehind.current = true;
      setShowDone(false);
      return;
    }
    if (wasBehind.current) {
      wasBehind.current = false;
      setShowDone(true);
      const t = setTimeout(() => setShowDone(false), 2600);
      return () => clearTimeout(t);
    }
  }, [behind]);

  const view: View = !online ? "offline" : pending ? "syncing" : showDone ? "done" : null;

  return (
    <div className="pointer-events-none fixed inset-x-0 top-0 z-[55] flex justify-center px-4 pt-[max(0.5rem,env(safe-area-inset-top))]">
      <AnimatePresence mode="wait">
        {view && (
          <motion.div
            key={view}
            role="status"
            initial={{ opacity: 0, y: -10, filter: "blur(4px)" }}
            animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            exit={{ opacity: 0, y: -6, filter: "blur(4px)" }}
            transition={{ type: "spring", duration: 0.35, bounce: 0 }}
            className="pointer-events-auto flex max-w-sm items-center gap-2 rounded-full bg-white/95 px-3.5 py-2 text-xs font-medium text-ink shadow-[0_0_0_1px_rgba(44,51,41,0.06),0_4px_12px_-2px_rgba(44,51,41,0.12)] backdrop-blur"
          >
            {view === "offline" ? (
              <CloudOffIcon className="h-4 w-4 shrink-0 text-terracotta" />
            ) : view === "syncing" ? (
              <CloudIcon className="h-4 w-4 shrink-0 text-sage" />
            ) : (
              <CheckIcon className="h-4 w-4 shrink-0 text-sage" />
            )}
            <span className="leading-snug">{COPY[view]}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
