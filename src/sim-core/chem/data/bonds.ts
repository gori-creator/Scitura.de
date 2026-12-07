/**
 * Bindungsenthalpien in kJ/mol bei 298,15 K (Gasphase).
 *
 * 1. `BOND_DISSOCIATION`: Bindungsdissoziationsenthalpien einzelner Bindungen
 *    in bestimmten Molekülen (A–B → A· + ·B), z. B. H₃C–H in Methan.
 *    Quelle: S. J. Blanksby, G. B. Ellison, „Bond Dissociation Energies of
 *    Organic Molecules“, Acc. Chem. Res. 36 (2003) 255–263, Tabellen in
 *    kcal/mol, hier mit 1 kcal = 4,184 kJ umgerechnet und auf 0,1 kJ/mol
 *    gerundet; Halogenmethane und Halogenwasserstoffe ergänzt aus dem CRC
 *    Handbook of Chemistry and Physics („Bond Dissociation Energies“, Luo).
 *    Diese Werte gehören zu Rechnungen über Einzelschritte (Mechanismen,
 *    Kettenreaktionen) und passen auf 1 kJ/mol zu den Bildungsenthalpien in
 *    `thermo.ts` (Test).
 * 2. `MEAN_BOND_ENTHALPY`: mittlere Bindungsenthalpien aus vielen Verbindungen,
 *    wie sie Schulbücher für Abschätzungen nach dem Satz von Hess benutzen.
 *    Quelle: P. Atkins, J. de Paula, Physikalische Chemie, Tabelle „Mittlere
 *    Bindungsenthalpien“. Mittelwerte weichen von den Dissoziationsenthalpien
 *    einzelner Moleküle ab (z. B. C–H: 412 mittel, 439,3 in CH₄).
 */
import type { Localized } from '../../../i18n/config';

export interface BondDissociation {
  /** Schlüssel, z. B. „CH3-H“, „Cl-Cl“, „iC3H7-H“ (sekundäres C–H in Propan). */
  id: string;
  /** Bindung in `subText`-Schreibweise mit Halbstrich, z. B. „H_3C–H“. */
  bond: string;
  /** In welchem Molekül, je Sprache. */
  molecule: Localized;
  /** Bindungsdissoziationsenthalpie in kJ/mol (298 K). */
  dH: number;
}

const d = (id: string, bond: string, de: string, en: string, dH: number): BondDissociation => ({ id, bond, molecule: { de, en }, dH });

export const BOND_DISSOCIATION: readonly BondDissociation[] = [
  // Zweiatomige Moleküle
  d('H-H', 'H–H', 'Wasserstoff', 'hydrogen', 436.0),
  d('F-F', 'F–F', 'Fluor', 'fluorine', 158.7),
  d('Cl-Cl', 'Cl–Cl', 'Chlor', 'chlorine', 242.6),
  d('Br-Br', 'Br–Br', 'Brom', 'bromine', 192.8),
  d('I-I', 'I–I', 'Iod', 'iodine', 151.1),
  d('H-F', 'H–F', 'Fluorwasserstoff', 'hydrogen fluoride', 570.3),
  d('H-Cl', 'H–Cl', 'Chlorwasserstoff', 'hydrogen chloride', 431.4),
  d('H-Br', 'H–Br', 'Bromwasserstoff', 'hydrogen bromide', 366.3),
  d('H-I', 'H–I', 'Iodwasserstoff', 'hydrogen iodide', 298.4),
  // C–H in Alkanen (primär < sekundär < tertiär: Radikalstabilität)
  d('CH3-H', 'H_3C–H', 'Methan', 'methane', 439.3),
  d('C2H5-H', 'C_2H_5–H', 'Ethan', 'ethane', 420.5),
  d('nC3H7-H', 'CH_3CH_2CH_2–H', 'Propan (primär)', 'propane (primary)', 423.0),
  d('iC3H7-H', '(CH_3)_2CH–H', 'Propan (sekundär)', 'propane (secondary)', 412.5),
  d('tC4H9-H', '(CH_3)_3C–H', '2-Methylpropan (tertiär)', '2-methylpropane (tertiary)', 403.8),
  // C–C
  d('CH3-CH3', 'H_3C–CH_3', 'Ethan', 'ethane', 377.4),
  // C–Halogen in Halogenmethanen
  d('CH3-F', 'H_3C–F', 'Fluormethan', 'fluoromethane', 460.2),
  d('CH3-Cl', 'H_3C–Cl', 'Chlormethan', 'chloromethane', 350.2),
  d('CH3-Br', 'H_3C–Br', 'Brommethan', 'bromomethane', 294.1),
  d('CH3-I', 'H_3C–I', 'Iodmethan', 'iodomethane', 238.9),
];

/** Bindungsdissoziationsenthalpie (kJ/mol) zu einem Schlüssel aus `BOND_DISSOCIATION`. */
export function bondDissociationEnthalpy(id: string): number {
  const entry = BOND_DISSOCIATION.find((b) => b.id === id);
  if (!entry) throw new Error(`Unbekannte Bindung: ${id}`);
  return entry.dH;
}

/** Mittlere Bindungsenthalpien in kJ/mol (Schlüssel mit „-“, „=“, „#“ für Einfach-, Doppel-, Dreifachbindung). */
export const MEAN_BOND_ENTHALPY: Readonly<Record<string, number>> = {
  'H-H': 436,
  'C-H': 412,
  'C-C': 348,
  'C=C': 612,
  'C#C': 837,
  'C-O': 360,
  'C=O': 743,
  'C-N': 305,
  'C-F': 484,
  'C-Cl': 338,
  'C-Br': 276,
  'C-I': 238,
  'O-H': 463,
  'N-H': 388,
  'O=O': 497,
  'N#N': 944,
  'F-F': 158,
  'Cl-Cl': 242,
  'Br-Br': 193,
  'I-I': 151,
  'H-F': 565,
  'H-Cl': 431,
  'H-Br': 366,
  'H-I': 299,
};
