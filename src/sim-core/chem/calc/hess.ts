/**
 * Satz von Hess: Gleichungen als Teilchenbilanz vervielfachen, addieren und
 * kürzen; Abschätzung über mittlere Bindungsenthalpien; Born-Haber-
 * Kreisprozess für Ionengitter. Alle Enthalpien in kJ/mol.
 *
 * Eine Gleichung wird als Bilanz geschrieben: Produkte mit positivem,
 * Edukte mit negativem Koeffizienten (C + O₂ → CO₂: { C: −1, O2: −1, CO2: 1 }).
 * Dann ist Umkehren dasselbe wie Malnehmen mit −1, und Addieren kürzt
 * Teilchen, die auf beiden Seiten stehen, von selbst.
 */
import { MEAN_BOND_ENTHALPY } from '../data/bonds';
import { atomizationEnthalpy, SECOND_ELECTRON_AFFINITY, SECOND_IONIZATION } from '../data/born-haber';
import { elementProperties } from '../data/element-properties';
import { elementBySymbol } from '../elements';
import type { Molecule } from '../draw/molecule';

/** Teilchenbilanz: Schlüssel → Koeffizient (Produkte positiv, Edukte negativ). */
export type SpeciesBalance = Readonly<Record<string, number>>;

export interface HessEquation {
  species: SpeciesBalance;
  /** Δ_rH in kJ/mol für den Formelumsatz dieser Gleichung. */
  dH: number;
}

/** Rundet Rechenreste weg (½ + ½ − 1 soll genau 0 sein). */
const clean = (x: number) => (Math.abs(x) < 1e-9 ? 0 : Math.round(x * 1e9) / 1e9);

/** Gleichung mit einem Faktor vervielfachen; negativer Faktor kehrt sie um (Vorzeichen von ΔH wechselt). */
export function scaleEquation(eq: HessEquation, factor: number): HessEquation {
  const species: Record<string, number> = {};
  for (const [k, v] of Object.entries(eq.species)) {
    const c = clean(v * factor);
    if (c !== 0) species[k] = c;
  }
  return { species, dH: clean(eq.dH * factor) };
}

export interface HessSum extends HessEquation {
  /** Teilchen, die in den vervielfachten Gleichungen auf beiden Seiten vorkommen (ganz oder teilweise gekürzt). */
  cancelled: string[];
}

/** Gleichungen mit Faktoren addieren und kürzen (Faktor 0: Gleichung wird nicht benutzt). */
export function sumEquations(eqs: readonly HessEquation[], factors: readonly number[]): HessSum {
  const total: Record<string, number> = {};
  const left = new Set<string>();
  const right = new Set<string>();
  let dH = 0;
  eqs.forEach((eq, i) => {
    const f = factors[i] ?? 0;
    if (f === 0) return;
    const s = scaleEquation(eq, f);
    dH += s.dH;
    for (const [k, v] of Object.entries(s.species)) {
      total[k] = (total[k] ?? 0) + v;
      (v < 0 ? left : right).add(k);
    }
  });
  const species: Record<string, number> = {};
  for (const [k, v] of Object.entries(total)) {
    const c = clean(v);
    if (c !== 0) species[k] = c;
  }
  const cancelled = [...left].filter((k) => right.has(k));
  return { species, dH: clean(dH), cancelled };
}

/** Gleiche Bilanz (Reihenfolge egal)? */
export function sameBalance(a: SpeciesBalance, b: SpeciesBalance, eps = 1e-9): boolean {
  const keys = new Set([...Object.keys(a), ...Object.keys(b)]);
  for (const k of keys) if (Math.abs((a[k] ?? 0) - (b[k] ?? 0)) > eps) return false;
  return true;
}

/** Bilanz in Edukte und Produkte zerlegen (Koeffizienten positiv, Reihenfolge wie in der Bilanz). */
export function balanceSides(b: SpeciesBalance): { reactants: [string, number][]; products: [string, number][] } {
  const reactants: [string, number][] = [];
  const products: [string, number][] = [];
  for (const [k, v] of Object.entries(b)) {
    if (v < 0) reactants.push([k, -v]);
    else if (v > 0) products.push([k, v]);
  }
  return { reactants, products };
}

/**
 * Lösungsfaktoren durch Ausprobieren: Alle Kombinationen aus `choices` für jede
 * Gleichung, deren Summe die Zielbilanz ergibt. Gibt die erste Lösung mit den
 * wenigsten benutzten Gleichungen zurück, sonst null.
 */
export function solveFactors(eqs: readonly HessEquation[], target: SpeciesBalance, choices: readonly number[] = [-2, -1, -0.5, 0, 0.5, 1, 2]): number[] | null {
  let best: number[] | null = null;
  const used = (f: number[]) => f.filter((x) => x !== 0).length;
  const rec = (i: number, acc: number[]) => {
    if (i === eqs.length) {
      if (sameBalance(sumEquations(eqs, acc).species, target) && (!best || used(acc) < used(best))) best = [...acc];
      return;
    }
    for (const c of choices) rec(i + 1, [...acc, c]);
  };
  rec(0, []);
  return best;
}

/* ------------------------------------------------------------------ */
/* Bindungsenthalpien                                                  */
/* ------------------------------------------------------------------ */

const ORDER_SIGN: Record<number, string> = { 1: '-', 2: '=', 3: '#' };

/** Schlüssel einer Bindung wie in `MEAN_BOND_ENTHALPY` („C-H“, „C=O“, „N#N“); die Reihenfolge der Elemente wird angepasst. */
export function bondKey(a: string, b: string, order: 1 | 2 | 3): string {
  const sign = ORDER_SIGN[order]!;
  const ab = `${a}${sign}${b}`;
  const ba = `${b}${sign}${a}`;
  if (ab in MEAN_BOND_ENTHALPY) return ab;
  if (ba in MEAN_BOND_ENTHALPY) return ba;
  return ab;
}

/** Bindungen eines Moleküls zählen, Schlüssel wie `MEAN_BOND_ENTHALPY`. */
export function bondCounts(mol: Pick<Molecule, 'atoms' | 'bonds'>): Record<string, number> {
  const out: Record<string, number> = {};
  for (const b of mol.bonds) {
    const k = bondKey(mol.atoms[b.a]!.el, mol.atoms[b.b]!.el, b.order);
    out[k] = (out[k] ?? 0) + 1;
  }
  return out;
}

/** Zählungen mehrerer Moleküle mit Koeffizienten zusammenfassen. */
export function addBondCounts(parts: readonly { counts: Record<string, number>; coefficient: number }[]): Record<string, number> {
  const out: Record<string, number> = {};
  for (const p of parts) for (const [k, v] of Object.entries(p.counts)) out[k] = (out[k] ?? 0) + v * p.coefficient;
  return out;
}

/** Summe der Bindungsenthalpien (kJ/mol); wirft bei einer Bindung ohne Tabellenwert. */
export function bondEnthalpySum(counts: Record<string, number>, table: Readonly<Record<string, number>> = MEAN_BOND_ENTHALPY): number {
  let sum = 0;
  for (const [k, n] of Object.entries(counts)) {
    const e = table[k];
    if (e === undefined) throw new Error(`Keine Bindungsenthalpie für ${k}`);
    sum += n * e;
  }
  return sum;
}

export interface BondEstimate {
  /** Summe der gespaltenen Bindungen (Edukte), Energie zuführen. */
  broken: number;
  /** Summe der gebildeten Bindungen (Produkte), Energie wird frei. */
  formed: number;
  /** Δ_rH ≈ Σ gespalten − Σ gebildet. */
  dH: number;
}

/** Δ_rH einer Gasreaktion aus mittleren Bindungsenthalpien. */
export function bondEstimate(broken: Record<string, number>, formed: Record<string, number>, table: Readonly<Record<string, number>> = MEAN_BOND_ENTHALPY): BondEstimate {
  const b = bondEnthalpySum(broken, table);
  const f = bondEnthalpySum(formed, table);
  return { broken: b, formed: f, dH: b - f };
}

/* ------------------------------------------------------------------ */
/* Born-Haber-Kreisprozess                                             */
/* ------------------------------------------------------------------ */

export interface IonicSolid {
  /** Metall, z. B. „Na“, „Mg“. */
  metal: string;
  /** Nichtmetall, z. B. „Cl“, „O“. */
  nonmetal: string;
  /** Ladung des Kations (1 oder 2). */
  cationCharge: 1 | 2;
  /** Ladung des Anions als Betrag (1 oder 2). */
  anionCharge: 1 | 2;
  /** Anionen je Formeleinheit (CaCl₂: 2). */
  anions: number;
  /** Δ_fH° des Salzes in kJ/mol. */
  dHf: number;
}

export type BornHaberStepId = 'atomize-metal' | 'atomize-nonmetal' | 'ionize-1' | 'ionize-2' | 'affinity-1' | 'affinity-2' | 'lattice';

export interface BornHaberStep {
  id: BornHaberStepId;
  /** Enthalpieänderung dieser Stufe in kJ/mol (je Formeleinheit). */
  dH: number;
  /** Enthalpie nach dieser Stufe, bezogen auf die Elemente (0). */
  level: number;
}

export interface BornHaberCycle {
  steps: BornHaberStep[];
  /** Gitterenthalpie (Bildung des Gitters aus gasförmigen Ionen), negativ. */
  lattice: number;
}

function firstIonization(symbol: string): number {
  const z = elementBySymbol(symbol)?.z;
  const v = z ? elementProperties(z)?.ionization : null;
  if (v == null) throw new Error(`Keine Ionisierungsenergie für ${symbol}`);
  return v;
}

function firstAffinity(symbol: string): number {
  const z = elementBySymbol(symbol)?.z;
  const v = z ? elementProperties(z)?.electronAffinity : null;
  if (v == null) throw new Error(`Keine Elektronenaffinität für ${symbol}`);
  return v;
}

/**
 * Born-Haber-Kreisprozess: Elemente → gasförmige Atome → gasförmige Ionen → Gitter.
 * Die Gitterenthalpie ist der Rest, damit die Summe aller Stufen Δ_fH° ergibt.
 */
export function bornHaber(s: IonicSolid): BornHaberCycle {
  const raw: { id: BornHaberStepId; dH: number }[] = [];
  raw.push({ id: 'atomize-metal', dH: atomizationEnthalpy(s.metal) });
  raw.push({ id: 'atomize-nonmetal', dH: s.anions * atomizationEnthalpy(s.nonmetal) });
  raw.push({ id: 'ionize-1', dH: firstIonization(s.metal) });
  if (s.cationCharge === 2) {
    const ie2 = SECOND_IONIZATION[s.metal];
    if (ie2 === undefined) throw new Error(`Keine 2. Ionisierungsenergie für ${s.metal}`);
    raw.push({ id: 'ionize-2', dH: ie2 });
  }
  raw.push({ id: 'affinity-1', dH: -s.anions * firstAffinity(s.nonmetal) });
  if (s.anionCharge === 2) {
    const ea2 = SECOND_ELECTRON_AFFINITY[s.nonmetal];
    if (ea2 === undefined) throw new Error(`Keine 2. Elektronenaffinität für ${s.nonmetal}`);
    raw.push({ id: 'affinity-2', dH: s.anions * ea2 });
  }
  const gasIons = raw.reduce((sum, r) => sum + r.dH, 0);
  const lattice = clean(s.dHf - gasIons);
  raw.push({ id: 'lattice', dH: lattice });
  let level = 0;
  const steps = raw.map((r) => {
    level = clean(level + r.dH);
    return { id: r.id, dH: clean(r.dH), level };
  });
  return { steps, lattice };
}
