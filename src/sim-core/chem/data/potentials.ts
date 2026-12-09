/**
 * Standardpotenziale E° bei 25 °C gegen die Standard-Wasserstoffelektrode,
 * einheitlich als Reduktion geschrieben (Ox + z e⁻ → Red).
 *
 * Quelle: Wo die IQB-Formelsammlung („Mathematisch-naturwissenschaftliche Formelsammlung“
 * für die Abiturprüfung, IQB Berlin),
 * Tabelle „Standardpotenziale“, einen Wert nennt, gilt dieser (Abiturstandard).
 * Übrige Werte: CRC Handbook of Chemistry and Physics, „Electrochemical series“
 * (Werte auf zwei bis drei Nachkommastellen gerundet). Ausnahme: Dichromat mit
 * dem in deutschen Tafelwerken üblichen Wert +1,33 V (CRC neuer: +1,36 V).
 * Jede Halbgleichung ist ausgeglichen (geprüft in tests/chem-daten.test.ts).
 */

export interface HalfCell {
  id: string;
  /** Reduktionsgleichung in der Schreibweise von formula.ts. */
  equation: string;
  /** Standardpotenzial in V. */
  E0: number;
  /** Zahl der übertragenen Elektronen. */
  z: number;
  /** Kurzbezeichnung des Redoxpaars, z. B. „Zn²⁺/Zn“. */
  couple: string;
}

const cell = (id: string, couple: string, equation: string, E0: number): HalfCell => {
  const m = /(\d*)\s*e-/.exec(equation);
  return { id, couple, equation, E0, z: m && m[1] ? Number(m[1]) : 1 };
};

export const HALF_CELLS: readonly HalfCell[] = [
  cell('li', 'Li⁺/Li', 'Li+ + e- -> Li', -3.04),
  cell('k', 'K⁺/K', 'K+ + e- -> K', -2.93),
  cell('ba', 'Ba²⁺/Ba', 'Ba^2+ + 2 e- -> Ba', -2.91),
  cell('ca', 'Ca²⁺/Ca', 'Ca^2+ + 2 e- -> Ca', -2.87),
  cell('na', 'Na⁺/Na', 'Na+ + e- -> Na', -2.71),
  cell('mg', 'Mg²⁺/Mg', 'Mg^2+ + 2 e- -> Mg', -2.37),
  cell('al', 'Al³⁺/Al', 'Al^3+ + 3 e- -> Al', -1.66),
  cell('mn', 'Mn²⁺/Mn', 'Mn^2+ + 2 e- -> Mn', -1.19),
  cell('h2o-h2', 'H₂O/H₂ (basisch)', '2 H2O + 2 e- -> H2 + 2 OH-', -0.83),
  cell('zn', 'Zn²⁺/Zn', 'Zn^2+ + 2 e- -> Zn', -0.76),
  cell('cr', 'Cr³⁺/Cr', 'Cr^3+ + 3 e- -> Cr', -0.74),
  cell('fe2', 'Fe²⁺/Fe', 'Fe^2+ + 2 e- -> Fe', -0.45),
  cell('cr3-cr2', 'Cr³⁺/Cr²⁺', 'Cr^3+ + e- -> Cr^2+', -0.41),
  cell('cd', 'Cd²⁺/Cd', 'Cd^2+ + 2 e- -> Cd', -0.4),
  cell('pbso4', 'PbSO₄/Pb', 'PbSO4 + 2 e- -> Pb + SO4^2-', -0.36),
  cell('co', 'Co²⁺/Co', 'Co^2+ + 2 e- -> Co', -0.28),
  cell('ni', 'Ni²⁺/Ni', 'Ni^2+ + 2 e- -> Ni', -0.26),
  cell('sn', 'Sn²⁺/Sn', 'Sn^2+ + 2 e- -> Sn', -0.14),
  cell('pb', 'Pb²⁺/Pb', 'Pb^2+ + 2 e- -> Pb', -0.13),
  cell('fe3', 'Fe³⁺/Fe', 'Fe^3+ + 3 e- -> Fe', -0.04),
  cell('h', 'H⁺/H₂', '2 H+ + 2 e- -> H2', 0),
  cell('s4o6', 'S₄O₆²⁻/S₂O₃²⁻', 'S4O6^2- + 2 e- -> 2 S2O3^2-', 0.08),
  cell('sn4', 'Sn⁴⁺/Sn²⁺', 'Sn^4+ + 2 e- -> Sn^2+', 0.15),
  cell('cu2-cu1', 'Cu²⁺/Cu⁺', 'Cu^2+ + e- -> Cu+', 0.15),
  cell('so4', 'SO₄²⁻/H₂SO₃', 'SO4^2- + 4 H+ + 2 e- -> H2SO3 + H2O', 0.17),
  cell('agcl', 'AgCl/Ag', 'AgCl + e- -> Ag + Cl-', 0.22),
  cell('calomel', 'Hg₂Cl₂/Hg (Kalomel)', 'Hg2Cl2 + 2 e- -> 2 Hg + 2 Cl-', 0.27),
  cell('cu', 'Cu²⁺/Cu', 'Cu^2+ + 2 e- -> Cu', 0.34),
  cell('fecn', '[Fe(CN)₆]³⁻/[Fe(CN)₆]⁴⁻', '[Fe(CN)6]^3- + e- -> [Fe(CN)6]^4-', 0.36),
  cell('o2-oh', 'O₂/OH⁻ (basisch)', 'O2 + 2 H2O + 4 e- -> 4 OH-', 0.4),
  cell('cu1', 'Cu⁺/Cu', 'Cu+ + e- -> Cu', 0.52),
  cell('i2', 'I₂/I⁻', 'I2 + 2 e- -> 2 I-', 0.54),
  cell('mno4-mno2', 'MnO₄⁻/MnO₂ (basisch)', 'MnO4^- + 2 H2O + 3 e- -> MnO2 + 4 OH-', 0.6),
  cell('o2-h2o2', 'O₂/H₂O₂', 'O2 + 2 H+ + 2 e- -> H2O2', 0.7),
  cell('fe3-fe2', 'Fe³⁺/Fe²⁺', 'Fe^3+ + e- -> Fe^2+', 0.77),
  cell('hg2', 'Hg₂²⁺/Hg', 'Hg2^2+ + 2 e- -> 2 Hg', 0.8),
  cell('ag', 'Ag⁺/Ag', 'Ag+ + e- -> Ag', 0.8),
  cell('hg', 'Hg²⁺/Hg', 'Hg^2+ + 2 e- -> Hg', 0.85),
  cell('no3', 'NO₃⁻/NO', 'NO3^- + 4 H+ + 3 e- -> NO + 2 H2O', 0.96),
  cell('br2', 'Br₂/Br⁻', 'Br2 + 2 e- -> 2 Br-', 1.07),
  cell('mno2', 'MnO₂/Mn²⁺', 'MnO2 + 4 H+ + 2 e- -> Mn^2+ + 2 H2O', 1.22),
  cell('o2', 'O₂/H₂O', 'O2 + 4 H+ + 4 e- -> 2 H2O', 1.23),
  cell('cr2o7', 'Cr₂O₇²⁻/Cr³⁺', 'Cr2O7^2- + 14 H+ + 6 e- -> 2 Cr^3+ + 7 H2O', 1.33),
  cell('cl2', 'Cl₂/Cl⁻', 'Cl2 + 2 e- -> 2 Cl-', 1.36),
  cell('pbo2', 'PbO₂/Pb²⁺', 'PbO2 + 4 H+ + 2 e- -> Pb^2+ + 2 H2O', 1.46),
  cell('au3', 'Au³⁺/Au', 'Au^3+ + 3 e- -> Au', 1.5),
  cell('mno4', 'MnO₄⁻/Mn²⁺', 'MnO4^- + 8 H+ + 5 e- -> Mn^2+ + 4 H2O', 1.51),
  cell('pbo2-pbso4', 'PbO₂/PbSO₄', 'PbO2 + SO4^2- + 4 H+ + 2 e- -> PbSO4 + 2 H2O', 1.69),
  cell('au1', 'Au⁺/Au', 'Au+ + e- -> Au', 1.69),
  cell('ce', 'Ce⁴⁺/Ce³⁺', 'Ce^4+ + e- -> Ce^3+', 1.72),
  cell('h2o2', 'H₂O₂/H₂O', 'H2O2 + 2 H+ + 2 e- -> 2 H2O', 1.78),
  cell('s2o8', 'S₂O₈²⁻/SO₄²⁻', 'S2O8^2- + 2 e- -> 2 SO4^2-', 2.01),
  cell('o3', 'O₃/O₂', 'O3 + 2 H+ + 2 e- -> O2 + H2O', 2.08),
  cell('f2', 'F₂/F⁻', 'F2 + 2 e- -> 2 F-', 2.87),
];

const BY_ID = new Map(HALF_CELLS.map((c) => [c.id, c]));

/** Halbzelle zur ID, sonst undefined. */
export function halfCellById(id: string): HalfCell | undefined {
  return BY_ID.get(id);
}
