"use client";

import { useLayoutEffect, useRef } from "react";

const MAX_DIGITS = 13;

/** "1500000" -> "1.500.000". The value itself stays a plain digit string. */
export const formatDigits = (digits: string): string =>
  digits ? Number(digits).toLocaleString("id-ID") : "";

interface CurrencyInputProps {
  /** Digits only, no separators: this is what gets stored and parsed to an integer. */
  value: string;
  onChange: (digits: string) => void;
  placeholder?: string;
  /** Extra classes for size/weight (padding-x and the "Rp" prefix are built in). */
  className?: string;
  /** "xl" is the big, centered amount used by the quick-add flow. */
  variant?: "md" | "xl";
  autoFocus?: boolean;
  "aria-label"?: string;
}

/** Rupiah amount field: shows dots as thousands separators while typing. */
export default function CurrencyInput({
  value,
  onChange,
  placeholder,
  className = "",
  variant = "md",
  autoFocus,
  "aria-label": ariaLabel,
}: CurrencyInputProps) {
  const ref = useRef<HTMLInputElement>(null);
  const caretDigits = useRef<number | null>(null);
  const display = formatDigits(value);

  const placeCaret = (digitsBefore: number) => {
    const el = ref.current;
    if (!el) return;
    let pos = 0;
    if (digitsBefore > 0) {
      pos = display.length;
      let seen = 0;
      for (let i = 0; i < display.length; i++) {
        if (/\d/.test(display[i]) && ++seen === digitsBefore) {
          pos = i + 1;
          break;
        }
      }
    }
    el.setSelectionRange(pos, pos);
  };

  // keep the caret next to the digit being edited after the dots are re-inserted
  useLayoutEffect(() => {
    if (caretDigits.current === null) return;
    placeCaret(caretDigits.current);
    caretDigits.current = null;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [display]);

  return (
    <div className="relative">
      <span
        className={`absolute top-1/2 -translate-y-1/2 text-ink-light pointer-events-none ${
          variant === "xl" ? "left-5 text-lg font-semibold" : "left-4 text-sm"
        }`}
      >
        Rp
      </span>
      <input
        ref={ref}
        type="text"
        inputMode="numeric"
        autoComplete="off"
        autoFocus={autoFocus}
        aria-label={ariaLabel}
        value={display}
        placeholder={placeholder}
        onChange={(e) => {
          const raw = e.target.value;
          const caret = e.target.selectionStart ?? raw.length;
          const before = raw.slice(0, caret).replace(/\D/g, "").length;
          const digits = raw
            .replace(/\D/g, "")
            .replace(/^0+(?=\d)/, "")
            .slice(0, MAX_DIGITS);
          const target = Math.min(before, digits.length);
          if (digits === value) {
            // nothing changed (e.g. a letter was typed): React will not re-render, so restore the caret ourselves
            requestAnimationFrame(() => placeCaret(target));
          } else {
            caretDigits.current = target;
          }
          onChange(digits);
        }}
        className={`w-full bg-white border border-pebble text-ink placeholder:text-ink-light/50 focus:outline-none focus:border-sage transition-colors ${
          variant === "xl"
            ? "pl-14 pr-5 rounded-bento text-right tabular-nums"
            : "pl-10 pr-4 rounded-bento-sm"
        } ${className}`}
      />
    </div>
  );
}
