"use client";

import { AnimatePresence, motion } from "framer-motion";
import { CheckIcon, CloudOffIcon } from "@/components/icons/UiIcons";
import { useToastStore } from "@/lib/store/toast-store";

/** Short confirmations above the bottom navigation. Enter = fade + rise + unblur, exit is subtler. */
export default function ToastHost() {
  const toasts = useToastStore((s) => s.toasts);

  return (
    <div
      aria-live="polite"
      className="pointer-events-none fixed inset-x-0 bottom-24 z-[70] flex flex-col items-center gap-2 px-4 md:bottom-6"
    >
      <AnimatePresence initial={false}>
        {toasts.map((t) => (
          <motion.div
            key={t.id}
            layout
            initial={{ opacity: 0, y: 12, filter: "blur(4px)" }}
            animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            exit={{ opacity: 0, y: 4, filter: "blur(4px)" }}
            transition={{ type: "spring", duration: 0.32, bounce: 0 }}
            className="pointer-events-auto flex max-w-sm items-center gap-2 rounded-full bg-ink px-4 py-2.5 text-sm font-medium text-oat shadow-[0_6px_16px_-4px_rgba(44,51,41,0.4)]"
          >
            {t.tone === "warn" ? (
              <CloudOffIcon className="h-4 w-4 shrink-0 text-terracotta-light" />
            ) : (
              <CheckIcon className="h-4 w-4 shrink-0 text-sage-light" />
            )}
            <span>{t.message}</span>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
