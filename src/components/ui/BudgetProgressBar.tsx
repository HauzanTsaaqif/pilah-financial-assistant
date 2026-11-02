"use client";

import { motion } from "framer-motion";
import { calcPercentage } from "@/lib/utils";

interface BudgetProgressBarProps {
  label: string;
  spent: number;
  budget: number;
  color: string;
  icon: React.ReactNode;
}

export default function BudgetProgressBar({
  label,
  spent,
  budget,
  color,
  icon,
}: BudgetProgressBarProps) {
  const percentage = calcPercentage(spent, budget);
  const remaining = budget - spent;
  const isOverBudget = spent > budget;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: "easeOut" }}
      className="bg-white/80 backdrop-blur-sm rounded-bento p-4 shadow-sm border border-pebble/50"
    >
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <div
            className="w-8 h-8 rounded-full flex items-center justify-center"
            style={{ backgroundColor: `${color}20` }}
          >
            {icon}
          </div>
          <span className="text-sm font-medium text-ink">{label}</span>
        </div>
        <span
          className={`text-sm font-semibold ${
            isOverBudget ? "text-danger" : "text-sage"
          }`}
        >
          {percentage}%
        </span>
      </div>

      {/* Progress Bar */}
      <div className="h-2.5 bg-pebble rounded-full overflow-hidden">
        <motion.div
          initial={{ width: 0 }}
          animate={{
            width: `${Math.min(percentage, 100)}%`,
            backgroundColor: isOverBudget ? "#C47A6A" : color,
          }}
          transition={{ duration: 1, ease: "easeOut", delay: 0.2 }}
          className="h-full rounded-full"
        />
      </div>

      <div className="flex justify-between mt-2">
        <span className="text-xs text-ink-light">
          Terpakai: Rp{spent.toLocaleString("id-ID")}
        </span>
        <span className="text-xs text-ink-light">
          {isOverBudget
            ? `Lebih Rp${Math.abs(remaining).toLocaleString("id-ID")}`
            : `Sisa Rp${remaining.toLocaleString("id-ID")}`}
        </span>
      </div>
    </motion.div>
  );
}
