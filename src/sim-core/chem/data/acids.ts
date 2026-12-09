/**
 * Säurekonstanten (pK_S) bei 25 °C, Ionenstärke → 0.
 *
 * Quelle: Wo die IQB-Formelsammlung („Mathematisch-naturwissenschaftliche Formelsammlung“
 * für die Abiturprüfung, IQB Berlin),
 * Tabelle „Säureexponent pKS und Basenexponent pKB“, einen Wert nennt, gilt
 * dieser (Abiturstandard der meisten Länder). Übrige Werte: D. C. Harris, Quantitative Chemical Analysis, Anhang G („Acid
 * dissociation constants“), ergänzt aus dem CRC Handbook of Chemistry and
 * Physics („Dissociation constants of inorganic/organic acids in aqueous solution“).
 * Sehr starke Säuren (HCl, HBr, HI, HClO₄, HNO₃, H₂SO₄ 1. Stufe) haben nur
 * Richtwerte; in Wasser sind sie praktisch vollständig protolysiert.
 */

export interface AcidData {
  id: string;
  name: { de: string; en: string };
  /** Formel der am stärksten protonierten Form, z. B. „H3PO4“, „NH4+“. */
  formula: string;
  /** Ladung der am stärksten protonierten Form. */
  charge: number;
  /** pK_S-Werte der Stufen, aufsteigend. */
  pKa: number[];
  /** true: in Wasser praktisch vollständig protolysiert (1. Stufe). */
  strong?: boolean;
}

export const ACIDS: readonly AcidData[] = [
  { id: 'hcl', name: { de: 'Salzsäure', en: 'Hydrochloric acid' }, formula: 'HCl', charge: 0, pKa: [-7], strong: true },
  { id: 'hbr', name: { de: 'Bromwasserstoffsäure', en: 'Hydrobromic acid' }, formula: 'HBr', charge: 0, pKa: [-9], strong: true },
  { id: 'hi', name: { de: 'Iodwasserstoffsäure', en: 'Hydroiodic acid' }, formula: 'HI', charge: 0, pKa: [-11], strong: true },
  { id: 'hclo4', name: { de: 'Perchlorsäure', en: 'Perchloric acid' }, formula: 'HClO4', charge: 0, pKa: [-10], strong: true },
  { id: 'hno3', name: { de: 'Salpetersäure', en: 'Nitric acid' }, formula: 'HNO3', charge: 0, pKa: [-1.37], strong: true },
  { id: 'h2so4', name: { de: 'Schwefelsäure', en: 'Sulfuric acid' }, formula: 'H2SO4', charge: 0, pKa: [-3, 1.99], strong: true },
  { id: 'h2so3', name: { de: 'Schweflige Säure', en: 'Sulfurous acid' }, formula: 'H2SO3', charge: 0, pKa: [1.85, 7.2] },
  { id: 'h3po4', name: { de: 'Phosphorsäure', en: 'Phosphoric acid' }, formula: 'H3PO4', charge: 0, pKa: [2.16, 7.21, 12.32] },
  { id: 'hf', name: { de: 'Flusssäure', en: 'Hydrofluoric acid' }, formula: 'HF', charge: 0, pKa: [3.2] },
  { id: 'hno2', name: { de: 'Salpetrige Säure', en: 'Nitrous acid' }, formula: 'HNO2', charge: 0, pKa: [3.25] },
  { id: 'h2co3', name: { de: 'Kohlensäure (CO₂ gelöst)', en: 'Carbonic acid (dissolved CO₂)' }, formula: 'H2CO3', charge: 0, pKa: [6.35, 10.33] },
  { id: 'hclo', name: { de: 'Hypochlorige Säure', en: 'Hypochlorous acid' }, formula: 'HClO', charge: 0, pKa: [7.53] },
  { id: 'hcn', name: { de: 'Blausäure', en: 'Hydrocyanic acid' }, formula: 'HCN', charge: 0, pKa: [9.21] },
  { id: 'h3bo3', name: { de: 'Borsäure', en: 'Boric acid' }, formula: 'H3BO3', charge: 0, pKa: [9.24] },
  { id: 'h2o2', name: { de: 'Wasserstoffperoxid', en: 'Hydrogen peroxide' }, formula: 'H2O2', charge: 0, pKa: [11.65] },
  { id: 'nh4', name: { de: 'Ammonium (Ammoniak)', en: 'Ammonium (ammonia)' }, formula: 'NH4+', charge: 1, pKa: [9.25] },
  { id: 'fe-aqua', name: { de: 'Hexaaquaeisen(III)', en: 'Hexaaquairon(III)' }, formula: '[Fe(H2O)6]^3+', charge: 3, pKa: [2.22] },
  { id: 'al-aqua', name: { de: 'Hexaaquaaluminium', en: 'Hexaaquaaluminium' }, formula: '[Al(H2O)6]^3+', charge: 3, pKa: [4.97] },
  { id: 'formic', name: { de: 'Ameisensäure', en: 'Formic acid' }, formula: 'HCOOH', charge: 0, pKa: [3.75] },
  { id: 'acetic', name: { de: 'Essigsäure', en: 'Acetic acid' }, formula: 'CH3COOH', charge: 0, pKa: [4.75] }, // IQB-Formelsammlung 4,75 (CRC 4,76)
  { id: 'propanoic', name: { de: 'Propansäure', en: 'Propanoic acid' }, formula: 'C2H5COOH', charge: 0, pKa: [4.87] },
  { id: 'chloroacetic', name: { de: 'Chloressigsäure', en: 'Chloroacetic acid' }, formula: 'CH2ClCOOH', charge: 0, pKa: [2.87] },
  { id: 'dichloroacetic', name: { de: 'Dichloressigsäure', en: 'Dichloroacetic acid' }, formula: 'CHCl2COOH', charge: 0, pKa: [1.35] },
  { id: 'trichloroacetic', name: { de: 'Trichloressigsäure', en: 'Trichloroacetic acid' }, formula: 'CCl3COOH', charge: 0, pKa: [0.66] },
  { id: 'lactic', name: { de: 'Milchsäure', en: 'Lactic acid' }, formula: 'CH3CH(OH)COOH', charge: 0, pKa: [3.86] },
  { id: 'benzoic', name: { de: 'Benzoesäure', en: 'Benzoic acid' }, formula: 'C6H5COOH', charge: 0, pKa: [4.2] },
  { id: 'phenol', name: { de: 'Phenol', en: 'Phenol' }, formula: 'C6H5OH', charge: 0, pKa: [10.0] },
  { id: 'oxalic', name: { de: 'Oxalsäure', en: 'Oxalic acid' }, formula: 'H2C2O4', charge: 0, pKa: [1.25, 3.81] },
  { id: 'succinic', name: { de: 'Bernsteinsäure', en: 'Succinic acid' }, formula: 'H2C4H4O4', charge: 0, pKa: [4.21, 5.64] },
  { id: 'tartaric', name: { de: 'Weinsäure', en: 'Tartaric acid' }, formula: 'H2C4H4O6', charge: 0, pKa: [3.04, 4.37] },
  { id: 'citric', name: { de: 'Citronensäure', en: 'Citric acid' }, formula: 'H3C6H5O7', charge: 0, pKa: [3.13, 4.76, 6.4] },
  { id: 'ascorbic', name: { de: 'Ascorbinsäure (Vitamin C)', en: 'Ascorbic acid (vitamin C)' }, formula: 'H2C6H6O6', charge: 0, pKa: [4.1, 11.79] },
  { id: 'glycine', name: { de: 'Glycin (Kation)', en: 'Glycine (cation)' }, formula: 'H3NCH2COOH+', charge: 1, pKa: [2.35, 9.78] },
  { id: 'methylammonium', name: { de: 'Methylammonium (Methylamin)', en: 'Methylammonium (methylamine)' }, formula: 'CH3NH3+', charge: 1, pKa: [10.64] },
  { id: 'pyridinium', name: { de: 'Pyridinium (Pyridin)', en: 'Pyridinium (pyridine)' }, formula: 'C5H5NH+', charge: 1, pKa: [5.2] },
  { id: 'anilinium', name: { de: 'Anilinium (Anilin)', en: 'Anilinium (aniline)' }, formula: 'C6H5NH3+', charge: 1, pKa: [4.6] },
  { id: 'tris', name: { de: 'TRIS-Puffer (Kation)', en: 'TRIS buffer (cation)' }, formula: '(HOCH2)3CNH3+', charge: 1, pKa: [8.07] },
];

const BY_ID = new Map(ACIDS.map((a) => [a.id, a]));

/** Säure zur ID, sonst undefined. */
export function acidById(id: string): AcidData | undefined {
  return BY_ID.get(id);
}

/**
 * pK_W des Wassers (Ionenprodukt) zwischen 0 und 100 °C, linear interpoliert.
 * Quelle: CRC Handbook („Ionization constant of water as a function of temperature“).
 */
const PKW_TABLE: [celsius: number, pKw: number][] = [
  [0, 14.944],
  [10, 14.535],
  [20, 14.167],
  [25, 13.995],
  [30, 13.836],
  [40, 13.535],
  [50, 13.262],
  [60, 13.017],
  [70, 12.799],
  [80, 12.598],
  [90, 12.422],
  [100, 12.265],
];

/** pK_W bei der Temperatur T in °C (außerhalb 0–100 °C begrenzt). */
export function pKw(celsius = 25): number {
  const t = Math.min(100, Math.max(0, celsius));
  for (let i = 1; i < PKW_TABLE.length; i++) {
    const [t1, p1] = PKW_TABLE[i]!;
    const [t0, p0] = PKW_TABLE[i - 1]!;
    if (t <= t1) return p0 + ((p1 - p0) * (t - t0)) / (t1 - t0);
  }
  return PKW_TABLE[PKW_TABLE.length - 1]![1];
}
