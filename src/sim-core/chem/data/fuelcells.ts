/**
 * Brennstoffzellentypen mit Elektrolyt, wanderndem Ion, Betriebstemperatur,
 * Elektrodenreaktionen und Kennlinienparametern.
 *
 * Alle Zahlen sind **Richtwerte** für typische Zellen, wie sie in Lehrbüchern
 * zur Brennstoffzellentechnik (z. B. Larminie/Dicks, „Fuel Cell Systems
 * Explained“; Kurzweil, „Brennstoffzellentechnik“) als Größenordnung genannt
 * werden; keine Daten eines bestimmten Produkts. Die Kennlinienparameter sind
 * so gewählt, dass Ruhespannung, Spannung bei typischer Stromdichte und
 * Leistungsmaximum in diesen Bereichen liegen.
 *
 * Die Gleichungen stehen in der Schreibweise von formula.ts und sind
 * ausgeglichen (geprüft in tests/chem-brennstoffzelle-kern.test.ts).
 */

export type FuelCellId = 'pem' | 'afc' | 'sofc' | 'dmfc';

export interface FuelCellKinetics {
  /** Tafel-Faktor A in V (η_akt = A · asinh(j / (2 j₀))) bei der Bezugstemperatur. */
  tafel: number;
  /** Austauschstromdichte j₀ in A/cm² bei der Bezugstemperatur. */
  j0: number;
  /** Aktivierungsenergie für j₀ in kJ/mol (Arrhenius). */
  activation: number;
  /** Flächenwiderstand in Ω·cm². */
  resistance: number;
  /** Grenzstromdichte in A/cm². */
  limiting: number;
  /** Faktor des Konzentrationsverlusts in V. */
  concentration: number;
  /** Brennstoffübertritt und innere Ströme als Stromdichte in A/cm². */
  crossover: number;
}

export interface FuelCellType {
  id: FuelCellId;
  name: { de: string; en: string };
  short: string;
  electrolyte: { de: string; en: string };
  /** Ion, das durch den Elektrolyten wandert (Schreibweise formula.ts). */
  ion: string;
  /** Richtung des Ions: von der Anode zur Kathode (+1) oder umgekehrt (−1). */
  ionDirection: 1 | -1;
  /** Brennstoff an der Anode (Schreibweise formula.ts, mit Zustand). */
  fuel: string;
  /** Elektronen je Mol Brennstoff (H₂: 2, CH₃OH: 6). */
  z: number;
  /** Typische Betriebstemperatur in °C und sinnvoller Bereich. */
  temperature: number;
  temperatureRange: [number, number];
  /** Anode (Oxidation) und Kathode (Reduktion) beim Betrieb, Gesamtreaktion. */
  anode: string;
  cathode: string;
  overall: string;
  /** Wasser entsteht an der Anode oder an der Kathode. */
  waterAt: 'anode' | 'cathode';
  kinetics: FuelCellKinetics;
  /** Typischer Einsatz. */
  use: { de: string; en: string };
}

export const FUEL_CELLS: readonly FuelCellType[] = [
  {
    id: 'pem',
    name: { de: 'Polymerelektrolytmembran-Brennstoffzelle', en: 'Proton exchange membrane fuel cell' },
    short: 'PEMFC',
    electrolyte: { de: 'Polymermembran (sulfoniert, feucht)', en: 'polymer membrane (sulfonated, humid)' },
    ion: 'H+',
    ionDirection: 1,
    fuel: 'H2(g)',
    z: 2,
    temperature: 80,
    temperatureRange: [20, 95],
    anode: '2 H2 -> 4 H+ + 4 e-',
    cathode: 'O2 + 4 H+ + 4 e- -> 2 H2O',
    overall: '2 H2 + O2 -> 2 H2O',
    waterAt: 'cathode',
    kinetics: { tafel: 0.03, j0: 4e-5, activation: 66, resistance: 0.15, limiting: 1.4, concentration: 0.05, crossover: 0.002 },
    use: { de: 'Autos, Busse, Notstrom, Schulversuche', en: 'cars, buses, backup power, school experiments' },
  },
  {
    id: 'afc',
    name: { de: 'Alkalische Brennstoffzelle', en: 'Alkaline fuel cell' },
    short: 'AFC',
    electrolyte: { de: 'Kalilauge (KOH-Lösung)', en: 'potassium hydroxide solution' },
    ion: 'OH-',
    ionDirection: -1,
    fuel: 'H2(g)',
    z: 2,
    temperature: 70,
    temperatureRange: [20, 90],
    anode: '2 H2 + 4 OH- -> 4 H2O + 4 e-',
    cathode: 'O2 + 2 H2O + 4 e- -> 4 OH-',
    overall: '2 H2 + O2 -> 2 H2O',
    waterAt: 'anode',
    kinetics: { tafel: 0.03, j0: 1e-4, activation: 50, resistance: 0.25, limiting: 0.8, concentration: 0.05, crossover: 0.001 },
    use: { de: 'Raumfahrt (Apollo, Spaceshuttle), Unterseeboote', en: 'spaceflight (Apollo, Space Shuttle), submarines' },
  },
  {
    id: 'sofc',
    name: { de: 'Festoxid-Brennstoffzelle', en: 'Solid oxide fuel cell' },
    short: 'SOFC',
    electrolyte: { de: 'Keramik (Zirconiumdioxid mit Yttrium)', en: 'ceramic (yttria-stabilised zirconia)' },
    ion: 'O^2-',
    ionDirection: -1,
    fuel: 'H2(g)',
    z: 2,
    temperature: 800,
    temperatureRange: [600, 1000],
    anode: '2 H2 + 2 O^2- -> 2 H2O + 4 e-',
    cathode: 'O2 + 4 e- -> 2 O^2-',
    overall: '2 H2 + O2 -> 2 H2O',
    waterAt: 'anode',
    kinetics: { tafel: 0.045, j0: 0.1, activation: 120, resistance: 0.3, limiting: 2, concentration: 0.06, crossover: 0.001 },
    use: { de: 'Kraft-Wärme-Kopplung in Gebäuden, Kraftwerke', en: 'combined heat and power in buildings, power plants' },
  },
  {
    id: 'dmfc',
    name: { de: 'Direkt-Methanol-Brennstoffzelle', en: 'Direct methanol fuel cell' },
    short: 'DMFC',
    electrolyte: { de: 'Polymermembran (sulfoniert, feucht)', en: 'polymer membrane (sulfonated, humid)' },
    ion: 'H+',
    ionDirection: 1,
    fuel: 'CH3OH(l)',
    z: 6,
    temperature: 70,
    temperatureRange: [20, 90],
    anode: '2 CH3OH + 2 H2O -> 2 CO2 + 12 H+ + 12 e-',
    cathode: '3 O2 + 12 H+ + 12 e- -> 6 H2O',
    overall: '2 CH3OH + 3 O2 -> 2 CO2 + 4 H2O',
    waterAt: 'cathode',
    kinetics: { tafel: 0.07, j0: 2e-5, activation: 60, resistance: 0.25, limiting: 0.5, concentration: 0.05, crossover: 0.05 },
    use: { de: 'kleine Geräte, Camping, Messstationen', en: 'small devices, camping, measuring stations' },
  },
];

export function fuelCell(id: FuelCellId | string): FuelCellType {
  return FUEL_CELLS.find((f) => f.id === id) ?? FUEL_CELLS[0]!;
}
