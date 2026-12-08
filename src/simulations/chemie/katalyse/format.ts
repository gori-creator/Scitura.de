/**
 * Zahlen für die Anzeige: Zehnerpotenzen mit hochgestellten Ziffern.
 */
import type { View } from './common';

/** Hochgestellte Ziffern, Minus als ⁻ */
export function superscript(n: number): string {
  return String(n).replace('-', '⁻').replace(/\d/g, (d) => '⁰¹²³⁴⁵⁶⁷⁸⁹'[Number(d)]!);
}

/** Zahl als „1,2 · 10⁻⁵“ (Mantisse mit festen Nachkommastellen) */
export function sciText(v: View, x: number, digits = 1): string {
  if (x <= 0) return '0';
  const e = Math.floor(Math.log10(x));
  const m = x / Math.pow(10, e);
  return `${v.fmt.fixed(m, digits)} · 10${superscript(e)}`;
}
