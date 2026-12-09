/**
 * Anzeige von Zahlen und Formeln: hoch- und tiefgestellte Ziffern, Gleichungen.
 */

/** Hochgestellte Ziffern, Minus als ⁻ */
export function superscript(n: number): string {
  return String(n).replace('-', '⁻').replace(/\d/g, (d) => '⁰¹²³⁴⁵⁶⁷⁸⁹'[Number(d)]!);
}

/** Ziffern tiefstellen: „C2H4“ → „C₂H₄“ */
export function subDigits(s: string): string {
  return s.replace(/(\d)/g, (d) => '₀₁₂₃₄₅₆₇₈₉'[Number(d)]!);
}

/** Gleichung zum Anzeigen (Ziffern in Formeln tiefgestellt, Koeffizienten bleiben, Pfeil) */
export function formulaText(eq: string): string {
  return eq
    .split(' ')
    .map((tok) => (tok === '->' ? '→' : /^\d+$/.test(tok) ? tok : subDigits(tok)))
    .join(' ');
}
