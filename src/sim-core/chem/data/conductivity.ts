/**
 * Ionenleitfähigkeiten bei unendlicher Verdünnung, 25 °C.
 *
 * Quelle: CRC Handbook of Chemistry and Physics, „Ionic conductivity and
 * diffusion at infinite dilution“. Die Tabelle dort nennt mehrwertige Ionen
 * je Äquivalent (½ Ba²⁺, ½ SO₄²⁻); hier steht dieser Wert in `perEquivalent`,
 * die molare Ionenleitfähigkeit ist |z| · perEquivalent.
 *
 * Einheit: S·cm²/mol. Mit c in mol/L gilt dann bequem
 * κ in mS/cm = Σ c_i · λ_i (Kohlrausch, ohne Konzentrationskorrektur).
 */

export interface IonConductivity {
  /** Schlüssel, z. B. „H+“, „SO4^2-“ (Schreibweise wie im Formel-Werkzeug). */
  ion: string;
  /** Ladungszahl mit Vorzeichen. */
  z: number;
  /** Ionenäquivalentleitfähigkeit λ°(1/|z| Ion) in S·cm²/mol. */
  perEquivalent: number;
  name: { de: string; en: string };
}

const i = (ion: string, z: number, perEquivalent: number, de: string, en: string): IonConductivity => ({ ion, z, perEquivalent, name: { de, en } });

export const ION_CONDUCTIVITY: readonly IonConductivity[] = [
  i('H+', 1, 349.65, 'Oxonium-Ion', 'Hydronium ion'),
  i('OH-', -1, 198.0, 'Hydroxid-Ion', 'Hydroxide ion'),
  i('Li+', 1, 38.66, 'Lithium-Ion', 'Lithium ion'),
  i('Na+', 1, 50.08, 'Natrium-Ion', 'Sodium ion'),
  i('K+', 1, 73.48, 'Kalium-Ion', 'Potassium ion'),
  i('NH4+', 1, 73.5, 'Ammonium-Ion', 'Ammonium ion'),
  i('Ag+', 1, 61.9, 'Silber-Ion', 'Silver ion'),
  i('Mg^2+', 2, 53.0, 'Magnesium-Ion', 'Magnesium ion'),
  i('Ca^2+', 2, 59.47, 'Calcium-Ion', 'Calcium ion'),
  i('Ba^2+', 2, 63.6, 'Barium-Ion', 'Barium ion'),
  i('F-', -1, 55.4, 'Fluorid-Ion', 'Fluoride ion'),
  i('Cl-', -1, 76.31, 'Chlorid-Ion', 'Chloride ion'),
  i('Br-', -1, 78.1, 'Bromid-Ion', 'Bromide ion'),
  i('I-', -1, 76.8, 'Iodid-Ion', 'Iodide ion'),
  i('NO3-', -1, 71.42, 'Nitrat-Ion', 'Nitrate ion'),
  i('ClO4-', -1, 67.3, 'Perchlorat-Ion', 'Perchlorate ion'),
  i('HCOO-', -1, 54.6, 'Formiat-Ion', 'Formate ion'),
  i('CH3COO-', -1, 40.9, 'Acetat-Ion', 'Acetate ion'),
  i('HSO4-', -1, 52.0, 'Hydrogensulfat-Ion', 'Hydrogen sulfate ion'),
  i('SO4^2-', -2, 80.0, 'Sulfat-Ion', 'Sulfate ion'),
  i('HCO3-', -1, 44.5, 'Hydrogencarbonat-Ion', 'Hydrogen carbonate ion'),
  i('CO3^2-', -2, 69.3, 'Carbonat-Ion', 'Carbonate ion'),
];

const BY_ION = new Map(ION_CONDUCTIVITY.map((x) => [x.ion, x]));

/** Eintrag zum Ion, sonst undefined. */
export function ionConductivity(ion: string): IonConductivity | undefined {
  return BY_ION.get(ion);
}

/** Molare Ionenleitfähigkeit λ° = |z| · λ°eq in S·cm²/mol (unbekanntes Ion: Fehler). */
export function molarIonConductivity(ion: string): number {
  const d = BY_ION.get(ion);
  if (!d) throw new Error(`Keine Ionenleitfähigkeit für ${ion}`);
  return Math.abs(d.z) * d.perEquivalent;
}
