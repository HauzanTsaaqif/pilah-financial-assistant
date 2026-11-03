export type Category = "needs" | "wants" | "savings";
export type Ratios = Record<Category, number>;

export const CATEGORY_NAME: Record<Category, string> = {
  needs: "Kebutuhan",
  wants: "Keinginan",
  savings: "Tabungan",
};

export const DEFAULT_RATIOS: Ratios = { needs: 50, wants: 30, savings: 20 };

const KEYS: Category[] = ["needs", "wants", "savings"];

/**
 * Moves one slider and rebalances the other two so the total stays exactly 100.
 * The others keep their relative proportion (50/30 stay 5:3); if both are 0 the remainder is split evenly.
 */
export function adjustRatios(current: Ratios, key: Category, value: number): Ratios {
  const v = Math.min(100, Math.max(0, Math.round(value)));
  const [a, b] = KEYS.filter((k) => k !== key);
  const remaining = 100 - v;
  const others = current[a] + current[b];

  let na: number;
  if (others <= 0) na = Math.ceil(remaining / 2);
  else na = Math.round((remaining * current[a]) / others);
  na = Math.min(remaining, Math.max(0, na));

  return { ...current, [key]: v, [a]: na, [b]: remaining - na } as Ratios;
}

export const ratiosTotal = (r: Ratios): number => r.needs + r.wants + r.savings;
export const isValidRatios = (r: Ratios): boolean =>
  KEYS.every((k) => Number.isInteger(r[k]) && r[k] >= 0) && ratiosTotal(r) === 100;
