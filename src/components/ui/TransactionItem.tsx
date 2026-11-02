"use client";

import { motion } from "framer-motion";
import { ArrowRightIcon, TrashIcon } from "@/components/icons/UiIcons";
import { Transaction } from "@/lib/store/transaction-store";
import { formatDate } from "@/lib/utils";

interface TransactionItemProps {
  transaction: Transaction;
  onDelete?: () => void;
  index?: number;
}

const categoryColors: Record<string, string> = {
  needs: "#7D9B76",
  wants: "#D99B78",
  savings: "#7D9B76",
};

const categoryLabels: Record<string, string> = {
  needs: "Kebutuhan",
  wants: "Keinginan",
  savings: "Tabungan",
};

export default function TransactionItem({
  transaction,
  onDelete,
  index = 0,
}: TransactionItemProps) {
  const isExpense = transaction.type === "expense";

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: index * 0.05 }}
      className="flex items-center gap-3 p-3 bg-white/60 rounded-bento-sm border border-pebble/30 hover:bg-white/90 transition-colors group"
    >
      {/* Icon */}
      <div
        className={`w-9 h-9 rounded-full flex items-center justify-center flex-shrink-0 ${
          isExpense ? "bg-terracotta/10" : "bg-sage/10"
        }`}
      >
        {isExpense ? (
          <ArrowRightIcon className="w-4 h-4 text-terracotta -rotate-45" />
        ) : (
          <ArrowRightIcon className="w-4 h-4 text-sage rotate-[135deg]" />
        )}
      </div>

      {/* Info */}
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-ink truncate">
          {transaction.description || (transaction.category ? categoryLabels[transaction.category] : "Pemasukan")}
        </p>
        <div className="flex items-center gap-2 mt-0.5">
          {transaction.category && (
            <span
              className="text-[10px] px-1.5 py-0.5 rounded-full"
              style={{
                backgroundColor: `${categoryColors[transaction.category]}15`,
                color: categoryColors[transaction.category],
              }}
            >
              {categoryLabels[transaction.category]}
            </span>
          )}
          <span className="text-[10px] text-ink-light">
            {transaction.date?.toDate ? formatDate(transaction.date.toDate(), "HH:mm") : ""}
          </span>
        </div>
      </div>

      {/* Amount */}
      <div className="text-right flex-shrink-0">
        <p
          className={`text-sm font-semibold ${
            isExpense ? "text-terracotta-dark" : "text-sage-dark"
          }`}
        >
          {isExpense ? "-" : "+"}Rp{transaction.amount.toLocaleString("id-ID")}
        </p>
      </div>

      {/* Delete */}
      {onDelete && (
        <button
          onClick={onDelete}
          className="opacity-0 group-hover:opacity-100 transition-opacity p-1.5 hover:bg-danger/10 rounded-full"
        >
          <TrashIcon className="w-3.5 h-3.5 text-ink-light hover:text-danger" />
        </button>
      )}
    </motion.div>
  );
}
