/**
 * Aufeinanderfolgende Ionisierungsenergien (kJ/mol) der Elemente Z = 1 bis 20.
 *
 * Eintrag i ist die Energie, um das (i + 1)-te Elektron vom Ion mit der
 * Ladung +i zu entfernen (Gasphase). Für Z = 1 bis 13 vollständig; für
 * Z = 14 bis 20 bis einschließlich des ersten Elektrons aus der nächstinneren
 * Schale (dort liegt der große Sprung).
 *
 * Quelle: CRC Handbook of Chemistry and Physics, Tabelle „Ionization Energies
 * of Atoms and Atomic Ions“ (eV, umgerechnet mit 96,485 kJ/mol je eV), auf
 * 0,1 kJ/mol bzw. 1 kJ/mol gerundet. Die ersten Werte stimmen mit
 * `element-properties.ts` (NIST) überein.
 */

const IE: Readonly<Record<number, readonly number[]>> = {
  1: [1312.0],
  2: [2372.3, 5250.5],
  3: [520.2, 7298.1, 11815.0],
  4: [899.5, 1757.1, 14848.7, 21006.6],
  5: [800.6, 2427.1, 3659.7, 25025.8, 32826.7],
  6: [1086.5, 2352.6, 4620.5, 6222.7, 37831, 47277],
  7: [1402.3, 2856, 4578.1, 7475.0, 9444.9, 53266.6, 64360],
  8: [1313.9, 3388.3, 5300.5, 7469.2, 10989.5, 13326.5, 71330, 84078],
  9: [1681.0, 3374.2, 6050.4, 8407.7, 11022.7, 15164.1, 17868, 92038.1, 106434.3],
  10: [2080.7, 3952.3, 6122, 9371, 12177, 15238, 19999, 23069.5, 115379.5, 131432],
  11: [495.8, 4562, 6910.3, 9543, 13354, 16613, 20117, 25496, 28932, 141362, 159076],
  12: [737.7, 1450.7, 7732.7, 10542.5, 13630, 18020, 21711, 25661, 31653, 35458, 169988, 189368],
  13: [577.5, 1816.7, 2744.8, 11577, 14842, 18379, 23326, 27465, 31853, 38473, 42647, 201266, 222316],
  14: [786.5, 1577.1, 3231.6, 4355.5, 16091],
  15: [1011.8, 1907, 2914.1, 4963.6, 6273.9, 21267],
  16: [999.6, 2252, 3357, 4556, 7004.3, 8495.8, 27107],
  17: [1251.2, 2298, 3822, 5158.6, 6542, 9362, 11018, 33604],
  18: [1520.6, 2665.8, 3931, 5771, 7238, 8781, 11995, 13842, 40760],
  19: [418.8, 3052],
  20: [589.8, 1145.4, 4912.4],
};

/** Aufeinanderfolgende Ionisierungsenergien (kJ/mol); leer, wenn nicht in der Tabelle. */
export function successiveIonization(z: number): readonly number[] {
  return IE[z] ?? [];
}

/** Sind alle Ionisierungsenergien des Elements bekannt (bis zum nackten Kern)? */
export function ionizationComplete(z: number): boolean {
  return successiveIonization(z).length === z;
}

/**
 * Nummer des Elektrons (1, 2, …), mit dem der erste große Sprung beginnt: das
 * erste Elektron, dessen Verhältnis zum vorigen mindestens drei Viertel des
 * größten Verhältnisses erreicht. Das entspricht der Zahl der Außenelektronen + 1.
 * Kleine Stufen innerhalb einer Schale (z. B. bei Aluminium 1817/578) zählen
 * so nicht. null, wenn kein Verhältnis über 2,5 liegt (H, He) oder Werte fehlen.
 */
export function ionizationJump(z: number): number | null {
  const ie = successiveIonization(z);
  const ratios = ie.slice(1).map((x, i) => x / ie[i]!);
  const max = Math.max(0, ...ratios);
  if (max < 2.5) return null;
  const i = ratios.findIndex((r) => r >= 0.75 * max);
  return i + 2;
}

/** Energie (kJ/mol), um `n` Elektronen nacheinander zu entfernen; null, wenn Werte fehlen. */
export function ionizationSum(z: number, n: number): number | null {
  const ie = successiveIonization(z);
  if (n < 0 || n > ie.length) return null;
  return ie.slice(0, n).reduce((a, b) => a + b, 0);
}
