import { daysBetween } from "./dates.ts";

/** Streak data kept on the user document (`users/{uid}.gamification`). */
export interface Gamification {
  currentStreak: number;
  longestStreak?: number;
  /** Local calendar day ("yyyy-MM-dd") of the last day something was logged. */
  lastEntryDay?: string | null;
}

export interface StreakPatch {
  currentStreak: number;
  longestStreak: number;
  lastEntryDay: string;
}

/**
 * The streak update caused by logging something on `today`.
 * Returns null when today is already counted, so the user document is written at most once a day.
 */
export function nextStreak(g: Gamification | undefined, today: string): StreakPatch | null {
  const last = g?.lastEntryDay ?? null;
  const current = g?.currentStreak ?? 0;
  const longest = g?.longestStreak ?? current;

  if (last === today) return null;
  const gap = last ? daysBetween(today, last) : Number.POSITIVE_INFINITY;
  if (gap < 0) return null; // device clock went backwards: never shorten or extend from the past

  const next = gap === 1 ? current + 1 : 1;
  return { currentStreak: next, longestStreak: Math.max(longest, next), lastEntryDay: today };
}

/**
 * The streak to show right now. A streak that missed a whole day reads 0 immediately,
 * without waiting for a write; yesterday's streak is still alive until today ends.
 */
export function effectiveStreak(g: Gamification | undefined, today: string): number {
  if (!g?.lastEntryDay) return 0;
  const gap = daysBetween(today, g.lastEntryDay);
  return gap >= 0 && gap <= 1 ? g.currentStreak ?? 0 : 0;
}
