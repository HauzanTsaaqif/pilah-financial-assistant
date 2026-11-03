"use client";

import { adjustRatios, CATEGORY_NAME, type Category, type Ratios } from "@/lib/budget";
import { formatCurrency } from "@/lib/utils";

const ROWS: { key: Category; text: string; accent: string }[] = [
  { key: "needs", text: "text-sage", accent: "accent-sage" },
  { key: "wants", text: "text-terracotta", accent: "accent-terracotta" },
  { key: "savings", text: "text-sage", accent: "accent-sage" },
];

interface RatioSlidersProps {
  ratios: Ratios;
  /** Monthly income, to show each pot in rupiah. */
  income: number;
  onChange: (next: Ratios) => void;
}

/** Three sliders that always add up to 100%: moving one rebalances the other two. */
export default function RatioSliders({ ratios, income, onChange }: RatioSlidersProps) {
  return (
    <div className="space-y-6">
      {ROWS.map(({ key, text, accent }) => (
        <div key={key}>
          <div className="mb-2 flex justify-between text-sm">
            <span className={`font-medium ${text}`}>{CATEGORY_NAME[key]}</span>
            <span className="font-semibold text-ink">{ratios[key]}%</span>
          </div>
          <input
            type="range"
            min={0}
            max={100}
            step={1}
            value={ratios[key]}
            aria-label={`Porsi ${CATEGORY_NAME[key]}`}
            onChange={(e) => onChange(adjustRatios(ratios, key, Number(e.target.value)))}
            className={`h-2 w-full cursor-pointer appearance-none rounded-full bg-pebble ${accent}`}
          />
          <p className="mt-1 text-xs text-ink-light">{formatCurrency(Math.round((income * ratios[key]) / 100))}</p>
        </div>
      ))}
      <p className="text-right text-xs text-ink-light">
        Total <span className="font-semibold text-ink">100%</span>
      </p>
    </div>
  );
}
