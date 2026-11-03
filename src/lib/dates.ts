import {
  differenceInCalendarDays,
  endOfMonth,
  format,
  getDaysInMonth,
  parse,
  startOfMonth,
} from "date-fns";
import { id } from "date-fns/locale";

// Day and month keys are built from the device's local calendar ("2026-11-03", "2026-11"),
// the same calendar the user sees. They double as Firestore document ids and streak markers.

const DAY = "yyyy-MM-dd";
const MONTH = "yyyy-MM";

export const dayKey = (d: Date = new Date()): string => format(d, DAY);
export const monthKey = (d: Date = new Date()): string => format(d, MONTH);

const monthDate = (key: string): Date => parse(key, MONTH, new Date(2000, 0, 1));

export const monthStart = (key: string): Date => startOfMonth(monthDate(key));
export const monthEnd = (key: string): Date => endOfMonth(monthDate(key));
export const daysInMonth = (key: string): number => getDaysInMonth(monthDate(key));
export const monthLabel = (key: string): string => format(monthDate(key), "MMMM yyyy", { locale: id });

/** "2026-11" shifted by `delta` months ("2026-10" for -1). */
export const shiftMonth = (key: string, delta: number): string => {
  const d = monthDate(key);
  return monthKey(new Date(d.getFullYear(), d.getMonth() + delta, 1));
};

/** Whole calendar days from `earlier` to `later` (both "yyyy-MM-dd"). */
export const daysBetween = (later: string, earlier: string): number =>
  differenceInCalendarDays(parse(later, DAY, new Date()), parse(earlier, DAY, new Date()));

export const isValidMonthKey = (key: string): boolean => /^\d{4}-(0[1-9]|1[0-2])$/.test(key);
