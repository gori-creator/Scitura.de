/** Schöne Schrittweite 1, 2 oder 5 mal Zehnerpotenz. */
export function niceStepSize(raw: number): number {
  if (!(raw > 0) || !Number.isFinite(raw)) return 1;
  const p = 10 ** Math.floor(Math.log10(raw));
  const m = raw / p;
  return (m <= 1 ? 1 : m <= 2 ? 2 : m <= 5 ? 5 : 10) * p;
}
/** Nächste schöne Obergrenze. */
export function niceMax(x: number): number {
  const s = niceStepSize(x / 4);
  return Math.max(s, Math.ceil(x / s - 1e-9) * s);
}
