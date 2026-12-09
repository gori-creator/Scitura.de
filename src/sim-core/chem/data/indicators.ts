/**
 * Säure-Base-Indikatoren: Umschlagbereich (pH), pK_S (Indikator als Säure HInd)
 * und Farben der sauren und basischen Form.
 *
 * Quelle: Umschlagbereiche nach der IQB-Formelsammlung („Mathematisch-naturwissenschaftliche Formelsammlung“
 * für die Abiturprüfung, IQB Berlin),
 * soweit dort aufgeführt; sonst CRC Handbook of Chemistry and Physics („Acid-base indicators“),
 * pK_S nach Harris, Quantitative Chemical Analysis (Tabelle der Indikatoren).
 * Farben sind Farbnamen; die Zeichenbausteine ordnen ihnen Theme-Farben zu
 * (keine festen Farbwerte in Simulationen).
 */

export type IndicatorColor = 'colorless' | 'red' | 'orange' | 'yellow' | 'green' | 'blue' | 'violet' | 'pink';

export interface Indicator {
  id: string;
  name: { de: string; en: string };
  /** Umschlagbereich [von, bis] in pH. */
  range: [number, number];
  pKa: number;
  acidColor: IndicatorColor;
  baseColor: IndicatorColor;
}

export const INDICATORS: readonly Indicator[] = [
  { id: 'thymol-blue-acid', name: { de: 'Thymolblau (1. Umschlag)', en: 'Thymol blue (1st change)' }, range: [1.2, 2.8], pKa: 1.7, acidColor: 'red', baseColor: 'yellow' },
  { id: 'methyl-orange', name: { de: 'Methylorange', en: 'Methyl orange' }, range: [3.0, 4.4], pKa: 3.5, acidColor: 'red', baseColor: 'orange' },
  { id: 'bromocresol-green', name: { de: 'Bromkresolgrün', en: 'Bromocresol green' }, range: [3.8, 5.4], pKa: 4.7, acidColor: 'yellow', baseColor: 'blue' },
  { id: 'methyl-red', name: { de: 'Methylrot', en: 'Methyl red' }, range: [4.2, 6.2], pKa: 5.0, acidColor: 'red', baseColor: 'yellow' },
  { id: 'litmus', name: { de: 'Lackmus', en: 'Litmus' }, range: [5.0, 8.0], pKa: 6.5, acidColor: 'red', baseColor: 'blue' },
  { id: 'bromothymol-blue', name: { de: 'Bromthymolblau', en: 'Bromothymol blue' }, range: [6.0, 7.6], pKa: 7.1, acidColor: 'yellow', baseColor: 'blue' },
  { id: 'thymol-blue', name: { de: 'Thymolblau (2. Umschlag)', en: 'Thymol blue (2nd change)' }, range: [8.0, 9.6], pKa: 8.9, acidColor: 'yellow', baseColor: 'blue' },
  { id: 'phenolphthalein', name: { de: 'Phenolphthalein', en: 'Phenolphthalein' }, range: [8.2, 10.0], pKa: 9.4, acidColor: 'colorless', baseColor: 'pink' },
  { id: 'thymolphthalein', name: { de: 'Thymolphthalein', en: 'Thymolphthalein' }, range: [9.3, 10.5], pKa: 9.9, acidColor: 'colorless', baseColor: 'blue' },
];

/** Anteil der basischen Form (0 … 1) bei gegebenem pH (Henderson-Hasselbalch). */
export function indicatorBaseFraction(indicator: Indicator, pH: number): number {
  return 1 / (1 + 10 ** (indicator.pKa - pH));
}
