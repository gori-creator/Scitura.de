/**
 * Löslichkeitsprodukte K_L bei 25 °C (Konzentrationen in mol/L).
 *
 * Quelle: CRC Handbook of Chemistry and Physics, „Solubility product
 * constants“. Werte für sehr schwer lösliche Hydroxide schwanken in der
 * Literatur um Zehnerpotenzen; sie taugen für Vergleiche, nicht für Analytik.
 */

export interface SolubilityData {
  /** Salzformel, z. B. „Ag2CrO4“. */
  formula: string;
  /** Kation mit Anzahl je Formeleinheit. */
  cation: { formula: string; count: number };
  /** Anion mit Anzahl je Formeleinheit. */
  anion: { formula: string; count: number };
  Ksp: number;
}

const s = (formula: string, cation: string, nc: number, anion: string, na: number, Ksp: number): SolubilityData => ({
  formula,
  cation: { formula: cation, count: nc },
  anion: { formula: anion, count: na },
  Ksp,
});

export const SOLUBILITY: readonly SolubilityData[] = [
  s('AgCl', 'Ag+', 1, 'Cl-', 1, 1.77e-10),
  s('AgBr', 'Ag+', 1, 'Br-', 1, 5.35e-13),
  s('AgI', 'Ag+', 1, 'I-', 1, 8.52e-17),
  s('Ag2CrO4', 'Ag+', 2, 'CrO4^2-', 1, 1.12e-12),
  s('Ag2CO3', 'Ag+', 2, 'CO3^2-', 1, 8.46e-12),
  s('Hg2Cl2', 'Hg2^2+', 1, 'Cl-', 2, 1.43e-18),
  s('BaSO4', 'Ba^2+', 1, 'SO4^2-', 1, 1.08e-10),
  s('BaCO3', 'Ba^2+', 1, 'CO3^2-', 1, 2.58e-9),
  s('BaF2', 'Ba^2+', 1, 'F-', 2, 1.84e-7),
  s('SrSO4', 'Sr^2+', 1, 'SO4^2-', 1, 3.44e-7),
  s('CaSO4', 'Ca^2+', 1, 'SO4^2-', 1, 4.93e-5),
  s('CaCO3', 'Ca^2+', 1, 'CO3^2-', 1, 3.36e-9),
  s('CaF2', 'Ca^2+', 1, 'F-', 2, 3.45e-11),
  s('Ca(OH)2', 'Ca^2+', 1, 'OH-', 2, 5.02e-6),
  s('MgCO3', 'Mg^2+', 1, 'CO3^2-', 1, 6.82e-6),
  s('Mg(OH)2', 'Mg^2+', 1, 'OH-', 2, 5.61e-12),
  s('PbCl2', 'Pb^2+', 1, 'Cl-', 2, 1.7e-5),
  s('PbI2', 'Pb^2+', 1, 'I-', 2, 9.8e-9),
  s('PbSO4', 'Pb^2+', 1, 'SO4^2-', 1, 2.53e-8),
  s('Fe(OH)2', 'Fe^2+', 1, 'OH-', 2, 4.87e-17),
  s('Fe(OH)3', 'Fe^3+', 1, 'OH-', 3, 2.79e-39),
  s('Al(OH)3', 'Al^3+', 1, 'OH-', 3, 1.3e-33),
  s('Cu(OH)2', 'Cu^2+', 1, 'OH-', 2, 2.2e-20),
  s('Zn(OH)2', 'Zn^2+', 1, 'OH-', 2, 3e-17),
];

/** Sättigungskonzentration (mol/L) des Salzes in reinem Wasser: K_L = (m·s)^m · (n·s)^n. */
export function solubilityInWater(data: SolubilityData): number {
  const m = data.cation.count;
  const n = data.anion.count;
  return (data.Ksp / (m ** m * n ** n)) ** (1 / (m + n));
}
