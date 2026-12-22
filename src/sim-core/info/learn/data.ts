/** Daten fürs maschinelle Lernen: Merkmale, Beispiele mit Beschriftung, Auszählen. */

export interface Feature {
  id: string;
  /** Ja-Nein-Merkmal (0 oder 1) oder Messwert. */
  kind: 'yesno' | 'number';
}
export interface Example {
  id: string;
  /** Ein Wert je Merkmal. */
  x: readonly number[];
  /** Nummer der Klasse. */
  label: number;
}

/** Wie viele Beispiele gehören zu jeder Klasse? */
export function countLabels(rows: readonly Example[], classes: number): number[] {
  const n = new Array<number>(classes).fill(0);
  for (const r of rows) n[r.label]!++;
  return n;
}
/** Häufigste Klasse; bei Gleichstand die mit der kleineren Nummer. */
export function majority(counts: readonly number[]): number {
  let best = 0;
  counts.forEach((c, i) => {
    if (c > counts[best]!) best = i;
  });
  return best;
}

/** Vertauschungstafel: Zeile = wahre Klasse, Spalte = vorhergesagte Klasse. */
export function confusion(rows: readonly Example[], classes: number, predict: (x: readonly number[]) => number): number[][] {
  const m = Array.from({ length: classes }, () => new Array<number>(classes).fill(0));
  for (const r of rows) m[r.label]![predict(r.x)]!++;
  return m;
}
/** Zahl der falsch zugeordneten Beispiele. */
export const mistakes = (rows: readonly Example[], predict: (x: readonly number[]) => number): number => rows.filter((r) => predict(r.x) !== r.label).length;
