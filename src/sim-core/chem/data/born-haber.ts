/**
 * Daten für Kreisprozesse über Atome und Ionen (Satz von Hess, Born-Haber,
 * Bindungsenthalpien), alle in kJ/mol bei 298,15 K.
 *
 * 1. `GAS_ATOMS`: Standardbildungsenthalpie gasförmiger Atome aus den
 *    Elementen im Standardzustand (Atomisierungsenthalpie je mol Atome).
 *    Für Metalle ist das die Sublimationsenthalpie, für zweiatomige Gase die
 *    halbe Bindungsdissoziationsenthalpie. Quelle: CRC Handbook of Chemistry
 *    and Physics, „Standard thermodynamic properties of chemical substances“,
 *    auf eine Nachkommastelle gerundet; passt zu `THERMO` (data/thermo.ts) und
 *    zu `BOND_DISSOCIATION` (data/bonds.ts): H–H 436,0 = 2 · 218,0.
 * 2. `SECOND_IONIZATION`: zweite Ionisierungsenergie (M⁺ → M²⁺ + e⁻).
 *    Quelle: CRC Handbook, „Ionization energies of the elements“ (NIST),
 *    aus eV umgerechnet und gerundet. Die erste Ionisierungsenergie steht in
 *    `ELEMENT_PROPERTIES` (data/element-properties.ts).
 * 3. `SECOND_ELECTRON_AFFINITY`: Energie für X⁻ + e⁻ → X²⁻ (positiv =
 *    muss zugeführt werden). Für O ist das ein **Richtwert**: Das O²⁻-Ion ist
 *    in der Gasphase nicht stabil, der Wert wird selbst aus Kreisprozessen
 *    gewonnen; Lehrbücher nennen 744 bis 844 kJ/mol. Hier 744 kJ/mol, damit
 *    die Gitterenthalpie von MgO zum CRC-Wert (3795 kJ/mol) passt.
 */

export interface GasAtom {
  /** Element, z. B. „Na“. */
  symbol: string;
  /** Δ_fH° des gasförmigen Atoms in kJ/mol. */
  dHf: number;
}

export const GAS_ATOMS: readonly GasAtom[] = [
  { symbol: 'H', dHf: 218.0 },
  { symbol: 'C', dHf: 716.7 },
  { symbol: 'N', dHf: 472.7 },
  { symbol: 'O', dHf: 249.2 },
  { symbol: 'F', dHf: 79.4 },
  { symbol: 'Cl', dHf: 121.3 },
  { symbol: 'Br', dHf: 111.9 },
  { symbol: 'I', dHf: 106.8 },
  { symbol: 'Li', dHf: 159.3 },
  { symbol: 'Na', dHf: 107.5 },
  { symbol: 'K', dHf: 89.0 },
  { symbol: 'Mg', dHf: 147.1 },
  { symbol: 'Ca', dHf: 177.8 },
];

/** Δ_fH° des gasförmigen Atoms (kJ/mol); wirft bei unbekanntem Element. */
export function atomizationEnthalpy(symbol: string): number {
  const a = GAS_ATOMS.find((x) => x.symbol === symbol);
  if (!a) throw new Error(`Keine Atomisierungsenthalpie für ${symbol}`);
  return a.dHf;
}

/** Zweite Ionisierungsenergie in kJ/mol. */
export const SECOND_IONIZATION: Readonly<Record<string, number>> = {
  Mg: 1450.7,
  Ca: 1145.4,
};

/** Zweite Elektronenaffinität in kJ/mol (zuzuführen); Richtwert, siehe oben. */
export const SECOND_ELECTRON_AFFINITY: Readonly<Record<string, number>> = {
  O: 744,
};
