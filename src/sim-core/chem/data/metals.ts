/**
 * Kennwerte reiner Metalle für die Metallbindung: elektrischer Widerstand,
 * Wärmeleitfähigkeit, Metallradius und Gittertyp.
 *
 * Quellen (alle Werte gerundet, als Richtwerte):
 * - Spezifischer Widerstand bei 20 °C (293 K): wo die IQB-Formelsammlung einen
 *   Wert nennt (Ag, Cu, Au, Al, W, Fe, Pb; dort in Ω·mm²/m, hier ×1000 in
 *   nΩ·m), gilt dieser (QUALITAET-CHEMIE 2.2); die übrigen Metalle: CRC
 *   Handbook of Chemistry and Physics, „Electrical Resistivity of Pure Metals“.
 * - Temperaturkoeffizient α des Widerstands um 20 °C: Tabellenwerte für reine
 *   Metalle (z. B. Giancoli, „Physics“, Tab. 25-1, und CRC); lineare Näherung
 *   ρ(T) = ρ₂₀ · (1 + α · (T − 20 °C)), brauchbar etwa von −100 °C bis 500 °C.
 *   `null`, wo kein verlässlicher Wert vorliegt.
 * - Wärmeleitfähigkeit bei 300 K: CRC Handbook, „Thermal Conductivity of
 *   Metals and Alloys“.
 * - Metallradius (Koordinationszahl 12): Greenwood/Earnshaw, „Chemistry of the
 *   Elements“, 2. Aufl.
 * - Gittertyp bei Raumtemperatur: kfz = kubisch-flächenzentriert (kubisch
 *   dichteste Packung), hdp = hexagonal dichteste Packung, krz =
 *   kubisch-raumzentriert; `other` für Zinn (β, tetragonal) und Quecksilber
 *   (fest rhomboedrisch).
 *
 * Schmelztemperatur und Dichte stehen in `element-properties.ts`.
 */

export type MetalLattice = 'kfz' | 'hdp' | 'krz' | 'other';

export interface MetalData {
  symbol: string;
  /** Spezifischer elektrischer Widerstand bei 20 °C in nΩ·m (= 10⁻⁹ Ω·m). */
  resistivity: number;
  /** Temperaturkoeffizient des Widerstands in 1/K (lineare Näherung um 20 °C). */
  alpha: number | null;
  /** Wärmeleitfähigkeit bei 300 K in W/(m·K). */
  thermalConductivity: number;
  /** Metallradius (Koordinationszahl 12) in pm. */
  metallicRadius: number;
  /** Gittertyp bei Raumtemperatur. */
  lattice: MetalLattice;
}

type Row = [symbol: string, resistivity: number, alpha: number | null, thermal: number, radius: number, lattice: MetalLattice];

const ROWS: Row[] = [
  ['Ag', 16, 0.0038, 429, 144, 'kfz'],
  ['Cu', 17.2, 0.00404, 401, 128, 'kfz'],
  ['Au', 22, 0.0034, 318, 144, 'kfz'],
  ['Al', 28, 0.0039, 237, 143, 'kfz'],
  ['Ca', 33.6, 0.0041, 201, 197, 'kfz'],
  ['Mg', 43.9, null, 156, 160, 'hdp'],
  ['Na', 47.7, null, 142, 186, 'krz'],
  ['W', 55, 0.0045, 174, 139, 'krz'],
  ['Zn', 59.0, 0.0037, 116, 134, 'hdp'],
  ['Ni', 69.3, 0.006, 91, 125, 'kfz'],
  ['K', 72.0, null, 102, 227, 'krz'],
  ['Li', 92.8, null, 85, 152, 'krz'],
  ['Fe', 100, 0.005, 80, 126, 'krz'],
  ['Pt', 105, 0.00392, 72, 139, 'kfz'],
  ['Sn', 115, 0.0045, 67, 158, 'other'],
  ['Pb', 210, 0.0039, 35, 175, 'kfz'],
];

export const METALS: readonly MetalData[] = ROWS.map(([symbol, resistivity, alpha, thermalConductivity, metallicRadius, lattice]) => ({
  symbol,
  resistivity,
  alpha,
  thermalConductivity,
  metallicRadius,
  lattice,
}));

const BY_SYMBOL = new Map(METALS.map((m) => [m.symbol, m]));

/** Kennwerte eines Metalls oder `undefined`. */
export function metalData(symbol: string): MetalData | undefined {
  return BY_SYMBOL.get(symbol);
}

/**
 * Spezifischer Widerstand in nΩ·m bei `celsius` (lineare Näherung). Ohne
 * Temperaturkoeffizient wird der Wert bei 20 °C zurückgegeben.
 */
export function resistivityAt(symbol: string, celsius: number): number {
  const m = BY_SYMBOL.get(symbol);
  if (!m) return NaN;
  if (m.alpha === null) return m.resistivity;
  return m.resistivity * (1 + m.alpha * (celsius - 20));
}

/** Elektrische Leitfähigkeit in MS/m (= 10⁶ S/m) bei `celsius` (Standard 20 °C). */
export function electricalConductivity(symbol: string, celsius = 20): number {
  const rho = resistivityAt(symbol, celsius);
  return 1000 / rho;
}

/** Zahl der nächsten Nachbarn im Gittertyp (kfz/hdp 12, krz 8, sonst null). */
export function coordinationNumber(lattice: MetalLattice): number | null {
  return lattice === 'krz' ? 8 : lattice === 'other' ? null : 12;
}
