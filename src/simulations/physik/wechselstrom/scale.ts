/** Runde Achsenteilungen. */

/** Nächstgrößere „schöne“ Zahl (1, 2, 2,5, 4, 5, 10 · Zehnerpotenz). */
export function niceCeil(x: number): number {
  if (!(x > 0) || !Number.isFinite(x)) return 1;
  const p = 10 ** Math.floor(Math.log10(x));
  for (const m of [1, 2, 2.5, 4, 5, 10]) if (x <= m * p * (1 + 1e-9)) return m * p;
  return 10 * p;
}

/** Teilung −Y … Y in vier Schritten. */
export const symmetric = (max: number): number[] => {
  const y = niceCeil(max);
  return [-y, -y / 2, 0, y / 2, y];
};

/** Teilung 0 … Y in `n` Schritten. */
export const upward = (max: number, n = 4): number[] => {
  const y = niceCeil(max);
  return Array.from({ length: n + 1 }, (_, i) => (y * i) / n);
};
