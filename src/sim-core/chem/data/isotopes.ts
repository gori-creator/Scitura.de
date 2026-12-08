/**
 * Natürliche Isotope ausgewählter Elemente: Massenzahl, Isotopenmasse und Häufigkeit.
 *
 * Quellen (gerundet, für Schulzwecke):
 * - Häufigkeiten (Stoffmengenanteile in %): IUPAC, „Isotopic compositions of the
 *   elements 2009“, M. Berglund, M. E. Wieser, Pure Appl. Chem. 83 (2011) 397–410.
 * - Isotopenmassen in u: Atomic Mass Evaluation AME 2016/2020 (Wang et al.).
 * - Radioaktive Isotope (Tritium, ¹⁴C, ⁴⁰K, ²³⁴U, ²³⁵U, ²³⁸U) mit `radioactive: true`;
 *   ³H und ¹⁴C kommen nur in Spuren vor (Häufigkeit 0).
 *
 * Alle Elemente von Z = 1 bis 20 sind vollständig (alle stabilen bzw. natürlich
 * vorkommenden Isotope), dazu Eisen, Kupfer, Brom und Uran als Beispiele.
 */

export interface Isotope {
  /** Massenzahl A = Protonen + Neutronen */
  a: number;
  /** Isotopenmasse in u */
  mass: number;
  /** natürliche Häufigkeit in % (Stoffmengenanteil); 0 = nur Spuren */
  abundance: number;
  /** radioaktiv (zerfällt), auch wenn natürlich vorkommend */
  radioactive?: boolean;
}

/** Isotope je Ordnungszahl. */
export const ISOTOPES: Readonly<Record<number, readonly Isotope[]>> = {
  1: [
    { a: 1, mass: 1.007825, abundance: 99.9885 },
    { a: 2, mass: 2.014102, abundance: 0.0115 },
    { a: 3, mass: 3.016049, abundance: 0, radioactive: true },
  ],
  2: [
    { a: 3, mass: 3.016029, abundance: 0.000134 },
    { a: 4, mass: 4.002603, abundance: 99.999866 },
  ],
  3: [
    { a: 6, mass: 6.015123, abundance: 7.59 },
    { a: 7, mass: 7.016003, abundance: 92.41 },
  ],
  4: [{ a: 9, mass: 9.012183, abundance: 100 }],
  5: [
    { a: 10, mass: 10.012937, abundance: 19.9 },
    { a: 11, mass: 11.009305, abundance: 80.1 },
  ],
  6: [
    { a: 12, mass: 12, abundance: 98.93 },
    { a: 13, mass: 13.003355, abundance: 1.07 },
    { a: 14, mass: 14.003242, abundance: 0, radioactive: true },
  ],
  7: [
    { a: 14, mass: 14.003074, abundance: 99.636 },
    { a: 15, mass: 15.000109, abundance: 0.364 },
  ],
  8: [
    { a: 16, mass: 15.994915, abundance: 99.757 },
    { a: 17, mass: 16.999132, abundance: 0.038 },
    { a: 18, mass: 17.99916, abundance: 0.205 },
  ],
  9: [{ a: 19, mass: 18.998403, abundance: 100 }],
  10: [
    { a: 20, mass: 19.99244, abundance: 90.48 },
    { a: 21, mass: 20.993847, abundance: 0.27 },
    { a: 22, mass: 21.991385, abundance: 9.25 },
  ],
  11: [{ a: 23, mass: 22.98977, abundance: 100 }],
  12: [
    { a: 24, mass: 23.985042, abundance: 78.99 },
    { a: 25, mass: 24.985837, abundance: 10.0 },
    { a: 26, mass: 25.982593, abundance: 11.01 },
  ],
  13: [{ a: 27, mass: 26.981538, abundance: 100 }],
  14: [
    { a: 28, mass: 27.976927, abundance: 92.223 },
    { a: 29, mass: 28.976495, abundance: 4.685 },
    { a: 30, mass: 29.97377, abundance: 3.092 },
  ],
  15: [{ a: 31, mass: 30.973762, abundance: 100 }],
  16: [
    { a: 32, mass: 31.972071, abundance: 94.99 },
    { a: 33, mass: 32.971459, abundance: 0.75 },
    { a: 34, mass: 33.967867, abundance: 4.25 },
    { a: 36, mass: 35.967081, abundance: 0.01 },
  ],
  17: [
    { a: 35, mass: 34.968853, abundance: 75.76 },
    { a: 37, mass: 36.965903, abundance: 24.24 },
  ],
  18: [
    { a: 36, mass: 35.967545, abundance: 0.3365 },
    { a: 38, mass: 37.962732, abundance: 0.0632 },
    { a: 40, mass: 39.962383, abundance: 99.6003 },
  ],
  19: [
    { a: 39, mass: 38.963707, abundance: 93.2581 },
    { a: 40, mass: 39.963999, abundance: 0.0117, radioactive: true },
    { a: 41, mass: 40.961826, abundance: 6.7302 },
  ],
  20: [
    { a: 40, mass: 39.962591, abundance: 96.941 },
    { a: 42, mass: 41.958618, abundance: 0.647 },
    { a: 43, mass: 42.958767, abundance: 0.135 },
    { a: 44, mass: 43.955482, abundance: 2.086 },
    { a: 46, mass: 45.953693, abundance: 0.004 },
    { a: 48, mass: 47.952534, abundance: 0.187 },
  ],
  26: [
    { a: 54, mass: 53.939611, abundance: 5.845 },
    { a: 56, mass: 55.934938, abundance: 91.754 },
    { a: 57, mass: 56.935394, abundance: 2.119 },
    { a: 58, mass: 57.933276, abundance: 0.282 },
  ],
  29: [
    { a: 63, mass: 62.929598, abundance: 69.15 },
    { a: 65, mass: 64.92779, abundance: 30.85 },
  ],
  35: [
    { a: 79, mass: 78.918338, abundance: 50.69 },
    { a: 81, mass: 80.916291, abundance: 49.31 },
  ],
  92: [
    { a: 234, mass: 234.040952, abundance: 0.0054, radioactive: true },
    { a: 235, mass: 235.04393, abundance: 0.7204, radioactive: true },
    { a: 238, mass: 238.050788, abundance: 99.2742, radioactive: true },
  ],
};

/** Natürliche Isotope eines Elements (leer, wenn nicht in der Tabelle). */
export function isotopesOf(z: number): readonly Isotope[] {
  return ISOTOPES[z] ?? [];
}

/**
 * Mittlere Atommasse in u aus Isotopenmassen und Häufigkeiten. Mit `abundances`
 * (in %, gleiche Reihenfolge) lassen sich andere Mischungen rechnen.
 * Die Summe der Häufigkeiten wird auf 100 % bezogen.
 */
export function averageAtomicMass(z: number, abundances?: readonly number[]): number | null {
  const iso = isotopesOf(z);
  if (!iso.length) return null;
  const w = iso.map((i, k) => abundances?.[k] ?? i.abundance);
  const sum = w.reduce((s, x) => s + x, 0);
  if (sum <= 0) return null;
  return iso.reduce((s, i, k) => s + i.mass * w[k]!, 0) / sum;
}

/** Status eines Kerns aus Z Protonen und N Neutronen. */
export type NuclideStatus = 'stable' | 'radioactive' | 'unknown';

/**
 * 'stable': natürlich vorkommend und stabil; 'radioactive': in der Tabelle als
 * radioaktiv markiert; 'unknown': kommt in der Natur nicht vor (oder nicht in der
 * Tabelle). Nur für Elemente der Tabelle aussagekräftig.
 */
export function nuclideStatus(z: number, n: number): NuclideStatus {
  const iso = isotopesOf(z).find((i) => i.a === z + n);
  if (!iso) return 'unknown';
  return iso.radioactive ? 'radioactive' : 'stable';
}
