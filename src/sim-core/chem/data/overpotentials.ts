/**
 * Überspannungen (Aktivierungsüberspannung) der Gasabscheidung bei 25 °C und
 * einer Stromdichte von 1 mA/cm², als Betrag in V.
 *
 * Quelle: Tabelle „Activation overpotential for the evolution of hydrogen,
 * oxygen and chlorine on various electrode materials at 25 °C“ im Artikel
 * „Overpotential“ der englischen Wikipedia (Stand 29.11.2026; dort selbst ohne
 * Einzelnachweis). Die Werte hängen stark von Oberfläche, Vorbehandlung und
 * Elektrolyt ab; sie taugen für Vergleiche und Schulrechnungen, nicht für
 * genaue Vorhersagen. Leere Zellen der Quelle fehlen hier (`undefined`).
 *
 * Die Tafel-Steigungen sind typische Lehrbuch-Größenordnungen (Richtwerte):
 * etwa 0,12 V je Zehnerpotenz der Stromdichte für Wasserstoff und Sauerstoff,
 * etwa 0,04 V für Chlor.
 */

export type EvolvedGas = 'H2' | 'O2' | 'Cl2';

export type ElectrodeMaterial = 'pt-black' | 'pt' | 'graphite' | 'fe' | 'cu' | 'ni' | 'pb' | 'hg' | 'ag' | 'au' | 'steel';

export interface OverpotentialData {
  material: ElectrodeMaterial;
  /** Deutscher und englischer Name des Werkstoffs. */
  name: { de: string; en: string };
  /** Betrag der Überspannung bei 1 mA/cm² in V. */
  H2?: number;
  O2?: number;
  Cl2?: number;
}

export const OVERPOTENTIAL_CURRENT_DENSITY = 1; // mA/cm²

export const OVERPOTENTIALS: readonly OverpotentialData[] = [
  { material: 'pt-black', name: { de: 'Platin (platiniert)', en: 'Platinum (platinised)' }, H2: 0.01, O2: 0.46, Cl2: 0.08 },
  { material: 'pt', name: { de: 'Platin (blank)', en: 'Platinum (smooth)' }, H2: 0.09, O2: 1.11, Cl2: 0.1 },
  { material: 'graphite', name: { de: 'Graphit', en: 'Graphite' }, H2: 0.47, O2: 0.5, Cl2: 0.12 },
  { material: 'fe', name: { de: 'Eisen', en: 'Iron' }, H2: 0.4, O2: 0.41 },
  { material: 'cu', name: { de: 'Kupfer', en: 'Copper' }, H2: 0.5, O2: 0.58 },
  { material: 'ni', name: { de: 'Nickel', en: 'Nickel' }, H2: 0.32, O2: 0.61 },
  { material: 'pb', name: { de: 'Blei', en: 'Lead' }, H2: 0.88, O2: 0.8 },
  { material: 'hg', name: { de: 'Quecksilber', en: 'Mercury' }, H2: 1.04 },
  { material: 'ag', name: { de: 'Silber', en: 'Silver' }, H2: 0.59, O2: 0.61 },
  { material: 'au', name: { de: 'Gold', en: 'Gold' }, H2: 0.12, O2: 0.96 },
  { material: 'steel', name: { de: 'Edelstahl', en: 'Stainless steel' }, H2: 0.42, O2: 0.28 },
];

/** Typische Tafel-Steigung in V je Zehnerpotenz der Stromdichte (Richtwert). */
export const TAFEL_SLOPE: Readonly<Record<EvolvedGas, number>> = { H2: 0.12, O2: 0.12, Cl2: 0.04 };

export function overpotentialData(material: ElectrodeMaterial): OverpotentialData {
  const d = OVERPOTENTIALS.find((o) => o.material === material);
  if (!d) throw new Error(`Überspannung für ${material} fehlt`);
  return d;
}
