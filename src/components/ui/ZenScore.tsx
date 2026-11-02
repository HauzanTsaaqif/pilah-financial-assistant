"use client";

import { motion } from "framer-motion";
import { SproutIcon } from "@/components/icons/PilahIcons";

interface ZenScoreProps {
  score: number;
  streak: number;
  streakMessage: string;
}

export default function ZenScore({ score, streak, streakMessage }: ZenScoreProps) {
  const getScoreColor = () => {
    if (score >= 80) return "#7D9B76";
    if (score >= 60) return "#D99B78";
    return "#C47A6A";
  };

  const getScoreLabel = () => {
    if (score >= 90) return "Sangat Tenang";
    if (score >= 80) return "Tenang";
    if (score >= 60) return "Cukup";
    if (score >= 40) return "Kurang";
    return "Perlu Perhatian";
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.5, ease: "easeOut" }}
      className="bg-white/80 backdrop-blur-sm rounded-bento-lg p-6 shadow-sm border border-pebble/50"
    >
      <div className="flex items-center gap-4">
        {/* Circular Score */}
        <div className="relative w-20 h-20 flex-shrink-0">
          <svg className="w-full h-full" viewBox="0 0 100 100">
            <circle
              cx="50"
              cy="50"
              r="45"
              fill="none"
              stroke="#E4E3DD"
              strokeWidth="8"
            />
            <motion.circle
              cx="50"
              cy="50"
              r="45"
              fill="none"
              stroke={getScoreColor()}
              strokeWidth="8"
              strokeLinecap="round"
              strokeDasharray={`${2 * Math.PI * 45}`}
              initial={{ strokeDashoffset: 2 * Math.PI * 45 }}
              animate={{
                strokeDashoffset:
                  2 * Math.PI * 45 - (2 * Math.PI * 45 * score) / 100,
              }}
              transition={{ duration: 1.5, ease: "easeOut" }}
              transform="rotate(-90 50 50)"
            />
          </svg>
          <div className="absolute inset-0 flex items-center justify-center">
            <span className="text-lg font-bold" style={{ color: getScoreColor() }}>
              {score}
            </span>
          </div>
        </div>

        {/* Score Info */}
        <div className="flex-1 min-w-0">
          <h3 className="text-sm font-semibold text-ink mb-1">Zen Score</h3>
          <p className="text-lg font-bold text-ink">{getScoreLabel()}</p>
          <div className="flex items-center gap-1.5 mt-2">
            <SproutIcon className="w-6 h-6 flex-shrink-0" />
            <span className="text-xs text-ink-light">{streakMessage}</span>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
