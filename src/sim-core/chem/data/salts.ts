/**
 * Einfache Salze: Schmelztemperaturen, zusammengesetzte Ionen, Namen und
 * Verhältnisformeln aus den Ionenladungen.
 *
 * Quellen:
 * - Schmelztemperaturen: CRC Handbook of Chemistry and Physics, Tabelle
 *   „Physical Constants of Inorganic Compounds“, auf ganze °C gerundet.
 *   **Richtwerte**: Andere Tabellenwerke weichen um einige Grad ab (bei MgO
 *   und Al₂O₃ um einige zehn Grad).
 * - Ionenladungen und Namen nach den IUPAC-Regeln für Salze (deutsche
 *   Schulbezeichnungen).
 */

import { elementBySymbol } from '../elements';

export interface SaltMeltingPoint {
  /** Formel wie in `parseFormula`, z. B. „CaCl2“. */
  formula: string;
  /** Kation (Elementsymbol) und Ladung. */
  cation: string;
  cationCharge: number;
  /** Anion (Elementsymbol) und Ladung als Betrag. */
  anion: string;
  anionCharge: number;
  /** Schmelztemperatur in °C (Richtwert). */
  meltingPoint: number;
}

const m = (formula: string, cation: string, cationCharge: number, anion: string, anionCharge: number, meltingPoint: number): SaltMeltingPoint => ({
  formula,
  cation,
  cationCharge,
  anion,
  anionCharge,
  meltingPoint,
});

export const SALT_MELTING_POINTS: readonly SaltMeltingPoint[] = [
  m('LiF', 'Li', 1, 'F', 1, 848),
  m('NaF', 'Na', 1, 'F', 1, 996),
  m('NaCl', 'Na', 1, 'Cl', 1, 801),
  m('NaBr', 'Na', 1, 'Br', 1, 747),
  m('NaI', 'Na', 1, 'I', 1, 661),
  m('KF', 'K', 1, 'F', 1, 858),
  m('KCl', 'K', 1, 'Cl', 1, 771),
  m('KBr', 'K', 1, 'Br', 1, 734),
  m('KI', 'K', 1, 'I', 1, 681),
  m('MgCl2', 'Mg', 2, 'Cl', 1, 714),
  m('CaCl2', 'Ca', 2, 'Cl', 1, 775),
  m('CaF2', 'Ca', 2, 'F', 1, 1418),
  m('MgO', 'Mg', 2, 'O', 2, 2825),
  m('CaO', 'Ca', 2, 'O', 2, 2613),
  m('Al2O3', 'Al', 3, 'O', 2, 2054),
];

export function saltMeltingPoint(formula: string): SaltMeltingPoint | undefined {
  return SALT_MELTING_POINTS.find((s) => s.formula === formula);
}

export interface PolyatomicIon {
  /** Formel ohne Ladung wie in `parseFormula`, z. B. „SO4“. */
  formula: string;
  /** Ladung mit Vorzeichen. */
  charge: number;
  name: { de: string; en: string };
}

/** Häufige zusammengesetzte Ionen der Sekundarstufe I. */
export const POLYATOMIC_IONS: readonly PolyatomicIon[] = [
  { formula: 'NH4', charge: 1, name: { de: 'Ammonium', en: 'ammonium' } },
  { formula: 'OH', charge: -1, name: { de: 'Hydroxid', en: 'hydroxide' } },
  { formula: 'NO3', charge: -1, name: { de: 'Nitrat', en: 'nitrate' } },
  { formula: 'CO3', charge: -2, name: { de: 'Carbonat', en: 'carbonate' } },
  { formula: 'SO4', charge: -2, name: { de: 'Sulfat', en: 'sulfate' } },
  { formula: 'PO4', charge: -3, name: { de: 'Phosphat', en: 'phosphate' } },
];

/** Namen einatomiger Anionen (Wortstamm für Salznamen), nach Elementsymbol. */
export const ANION_STEMS: Readonly<Record<string, { de: string; en: string }>> = {
  H: { de: 'hydrid', en: 'hydride' },
  N: { de: 'nitrid', en: 'nitride' },
  O: { de: 'oxid', en: 'oxide' },
  F: { de: 'fluorid', en: 'fluoride' },
  P: { de: 'phosphid', en: 'phosphide' },
  S: { de: 'sulfid', en: 'sulfide' },
  Cl: { de: 'chlorid', en: 'chloride' },
  Br: { de: 'bromid', en: 'bromide' },
  I: { de: 'iodid', en: 'iodide' },
};

function gcd(a: number, b: number): number {
  return b === 0 ? Math.abs(a) : gcd(b, a % b);
}

/**
 * Kleinste Anzahlen von Kationen und Anionen, deren Ladungen sich ausgleichen,
 * z. B. (+3, −2) → 2 Kationen, 3 Anionen.
 */
export function saltCounts(cationCharge: number, anionCharge: number): { cations: number; anions: number } {
  const c = Math.abs(Math.round(cationCharge));
  const a = Math.abs(Math.round(anionCharge));
  if (c === 0 || a === 0) throw new Error('Ionenladung darf nicht 0 sein');
  const l = (c * a) / gcd(c, a);
  return { cations: l / c, anions: l / a };
}

/** Teil einer Formel: einatomig „Ca“ + Index, zusammengesetzt mit Klammer „(PO4)2“. */
function part(formula: string, count: number): string {
  if (count === 1) return formula;
  const poly = !elementBySymbol(formula);
  return poly ? `(${formula})${count}` : `${formula}${count}`;
}

/** Verhältnisformel im Format von `parseFormula`, z. B. „Ca3(PO4)2“, „Al2O3“. */
export function saltFormula(cation: string, cationCount: number, anion: string, anionCount: number): string {
  return part(cation, cationCount) + part(anion, anionCount);
}

/**
 * Name eines Salzes aus Kation und Anion, z. B. „Natriumchlorid“ / „sodium chloride“,
 * „Ammoniumsulfat“ / „ammonium sulfate“. Unbekannte Bausteine: null.
 */
export function saltName(cation: string, anion: string): { de: string; en: string } | null {
  const polyC = POLYATOMIC_IONS.find((p) => p.formula === cation && p.charge > 0);
  const el = elementBySymbol(cation);
  const c = polyC ? polyC.name : el ? el.name : null;
  const polyA = POLYATOMIC_IONS.find((p) => p.formula === anion && p.charge < 0);
  const a = polyA ? { de: polyA.name.de.toLowerCase(), en: polyA.name.en } : ANION_STEMS[anion];
  if (!c || !a) return null;
  return { de: `${c.de}${a.de}`, en: `${c.en.toLowerCase()} ${a.en}` };
}
