/**
 * Mittlere Bindungslängen (Kernabstände) in pm, gerundet auf 1 pm.
 *
 * Quellen: P. Atkins, J. de Paula, Physikalische Chemie, Tabelle „Mittlere
 * Bindungslängen“; zweiatomige Moleküle (H₂, Halogene, Halogenwasserstoffe, O₂, N₂)
 * nach dem CRC Handbook of Chemistry and Physics, „Bond Lengths and Angles in
 * Diatomic Molecules“ (Gleichgewichtsabstand r_e). Die Schlüssel sind dieselben wie
 * in `MEAN_BOND_ENTHALPY` (`data/bonds.ts`): „-“ Einfach-, „=“ Doppel-,
 * „#“ Dreifachbindung; den Schlüssel zu zwei Atomen liefert `bondKey` aus
 * `calc/hess.ts`.
 *
 * Mittelwerte hängen vom Molekül ab, z. B. C=O: 120 pm im Mittel (Aldehyde,
 * Ketone), 116 pm in CO₂; C–H: 109 pm im Mittel. Für die Schule (Vergleich von
 * Einfach-, Doppel- und Dreifachbindung, Halogenreihe) genügen die Mittelwerte.
 */

/** Mittlere Bindungslängen in pm (Schlüssel wie `MEAN_BOND_ENTHALPY`). */
export const MEAN_BOND_LENGTH: Readonly<Record<string, number>> = {
  'H-H': 74,
  'C-H': 109,
  'C-C': 154,
  'C=C': 134,
  'C#C': 120,
  'C-O': 143,
  'C=O': 120,
  'C-N': 147,
  'C-F': 135,
  'C-Cl': 177,
  'C-Br': 194,
  'C-I': 214,
  'O-H': 96,
  'N-H': 101,
  'O=O': 121,
  'N#N': 110,
  'F-F': 142,
  'Cl-Cl': 199,
  'Br-Br': 228,
  'I-I': 267,
  'H-F': 92,
  'H-Cl': 127,
  'H-Br': 141,
  'H-I': 161,
};

/** Bindungsordnung aus dem Schlüssel („-“ 1, „=“ 2, „#“ 3). */
export function bondOrderOfKey(key: string): 1 | 2 | 3 {
  if (key.includes('#')) return 3;
  if (key.includes('=')) return 2;
  return 1;
}

/** Die beiden Elementsymbole eines Schlüssels, z. B. „C=O“ → ['C', 'O']. */
export function bondAtomsOfKey(key: string): [string, string] {
  const parts = key.split(/[-=#]/);
  if (parts.length !== 2 || !parts[0] || !parts[1]) throw new Error(`Ungültiger Bindungsschlüssel: ${key}`);
  return [parts[0], parts[1]];
}

/** Mittlere Bindungslänge in pm; wirft bei unbekanntem Schlüssel. */
export function bondLength(key: string): number {
  const value = MEAN_BOND_LENGTH[key];
  if (value === undefined) throw new Error(`Unbekannte Bindungslänge: ${key}`);
  return value;
}
