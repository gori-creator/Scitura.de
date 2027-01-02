/**
 * Rechenlogik für „Ionenbindung und Salze“: Elektronenübergang vom Metall zum
 * Nichtmetall, Verhältnisformel aus den Ionenladungen, Natriumchlorid-Gitter
 * (Lagen, Nachbarn, verschobene Schicht), Eigenschaften (Leitfähigkeit,
 * Schmelztemperatur, Coulomb-Vergleich) und die Übungsaufgaben.
 *
 * Tabellenwerte kommen aus dem Chemie-Kern: Ionen und Ionenradien
 * (`elements.ts`, Shannon), Schmelztemperaturen und zusammengesetzte Ionen
 * (`data/salts.ts`, Richtwerte nach CRC), Bildungsenthalpien (`data/thermo.ts`)
 * und der Born-Haber-Kreisprozess (`calc/hess.ts`).
 */

import { formatNumber, seededRandom } from '../../../sim-core';
import {
  bornHaber,
  elementBySymbol,
  mainGroup,
  POLYATOMIC_IONS,
  SALT_MELTING_POINTS,
  saltCounts,
  saltFormula,
  saltName,
  shellOccupancy,
  THERMO,
  type BornHaberCycle,
  type Element,
  type SaltMeltingPoint,
} from '../../../sim-core/chem';
import { L, type Lang, type Localized } from './util';

export type Level = 'basic' | 'adv';

/** Feste Stofffarben (nur hier); alles andere kommt aus dem Theme. */
export const SUBSTANCE_COLORS = {
  /** Kochsalzkristall, weiß-grau */
  salt: '#e8edf2',
  /** glühende Salzschmelze */
  melt: '#ff8a2a',
  /** Wasser der Lösung */
  water: '#9cc9f0',
  /** leuchtende Lampe, Flamme */
  lamp: '#ffd54a',
  /** heißer Kern der Natriumflamme */
  flameCore: '#fffbe8',
  /** Chlorgas, gelbgrün */
  chlorine: '#c9d65a',
} as const;

/* ------------------------------------------------------------------ */
/* Schreibweise                                                        */
/* ------------------------------------------------------------------ */

const SUP = '⁰¹²³⁴⁵⁶⁷⁸⁹';
const SUB = '₀₁₂₃₄₅₆₇₈₉';
const sup = (n: number) => String(n).replace(/\d/g, (d) => SUP[Number(d)]!);

/** Ladung als Hochzahl: +1 → „⁺“, −2 → „²⁻“, 0 → „“. */
export function chargeSup(q: number): string {
  if (q === 0) return '';
  return (Math.abs(q) === 1 ? '' : sup(Math.abs(q))) + (q > 0 ? '⁺' : '⁻');
}

/** Ladung als Text mit echtem Minuszeichen, z. B. „+1“, „−2“, „0“. */
export function signed(q: number): string {
  return q > 0 ? `+${q}` : q < 0 ? `−${-q}` : '0';
}

/** Formel mit tiefgestellten Ziffern: „Ca3(PO4)2“ → „Ca₃(PO₄)₂“. */
export function subscript(f: string): string {
  return f.replace(/\d/g, (d) => SUB[Number(d)]!);
}

/** Ion als Text, z. B. „Na⁺“, „SO₄²⁻“. */
export function ionText(formula: string, charge: number): string {
  return subscript(formula) + chargeSup(charge);
}

export const SHELL_NAMES = ['K', 'L', 'M', 'N'] as const;

/** Lewis-Punkte je Seite (oben, rechts, unten, links): erst einzeln, dann paarweise. */
export function lewisDots(valence: number, helium = false): [number, number, number, number] {
  const v = Math.max(0, Math.min(8, Math.round(valence)));
  if (helium && v === 2) return [2, 0, 0, 0];
  const sides: [number, number, number, number] = [0, 0, 0, 0];
  for (let i = 0; i < v; i++) sides[i % 4]! += 1;
  return sides;
}

/** Elektronen je Schale (vier Einträge). */
export function shellsOf(electrons: number): number[] {
  const s = electrons > 0 ? shellOccupancy(Math.min(36, Math.round(electrons))) : [];
  return [0, 1, 2, 3].map((i) => s[i] ?? 0);
}

export function outerElectrons(shells: readonly number[]): number {
  for (let i = shells.length - 1; i >= 0; i--) if ((shells[i] ?? 0) > 0) return shells[i]!;
  return 0;
}

/* ------------------------------------------------------------------ */
/* Bildung: Elektronenübergang                                         */
/* ------------------------------------------------------------------ */

export interface SaltCase {
  id: string;
  metal: Element;
  nonmetal: Element;
  /** Ladung des Kations (positiv) */
  qc: number;
  /** Ladung des Anions (negativ) */
  qa: number;
  /** Zahl der Kationen und Anionen in der Formeleinheit */
  nc: number;
  na: number;
  formula: string;
  /** Thermo-Schlüssel für den Born-Haber-Kreisprozess, falls vorhanden */
  thermo?: string;
}

const pairs: [string, string, string?][] = [
  ['Na', 'Cl', 'NaCl(s)'],
  ['Li', 'F'],
  ['K', 'Cl', 'KCl(s)'],
  ['Na', 'F'],
  ['Mg', 'O', 'MgO(s)'],
  ['Ca', 'O', 'CaO(s)'],
  ['Mg', 'Cl'],
  ['Ca', 'Cl', 'CaCl2(s)'],
  ['Ca', 'F'],
  ['Na', 'O'],
  ['K', 'S'],
  ['Al', 'O'],
];

/** Ladung eines einatomigen Ions im Schulmodell aus der Hauptgruppe. */
export function ionCharge(el: Element): number {
  const g = mainGroup(el);
  if (g === null) throw new Error(`Keine Hauptgruppe: ${el.symbol}`);
  return g <= 3 ? g : g - 8;
}

export const SALT_CASES: readonly SaltCase[] = pairs.map(([m, n, thermo]) => {
  const metal = elementBySymbol(m)!;
  const nonmetal = elementBySymbol(n)!;
  const qc = ionCharge(metal);
  const qa = ionCharge(nonmetal);
  const c = saltCounts(qc, qa);
  const formula = saltFormula(m, c.cations, n, c.anions);
  return { id: formula, metal, nonmetal, qc, qa, nc: c.cations, na: c.anions, formula, thermo };
});

export function saltCase(id: string): SaltCase {
  return SALT_CASES.find((s) => s.id === id) ?? SALT_CASES[0]!;
}

/** Zahl der Elektronen, die insgesamt übergehen. */
export function transferCount(s: SaltCase): number {
  return s.nc * s.qc;
}

/** Reihenfolge der Übergänge: jedes Metallatom gibt nacheinander an das nächste Nichtmetallatom, das noch Platz hat. */
export function transferPlan(s: SaltCase): { from: number; to: number }[] {
  const need = Array.from({ length: s.na }, () => -s.qa);
  const plan: { from: number; to: number }[] = [];
  let to = 0;
  for (let m = 0; m < s.nc; m++) {
    for (let k = 0; k < s.qc; k++) {
      while (need[to] === 0) to++;
      plan.push({ from: m, to });
      need[to]! -= 1;
    }
  }
  return plan;
}

export interface TransferState {
  /** Elektronen je Metallatom und je Nichtmetallatom */
  metal: number[];
  nonmetal: number[];
  /** Ladung je Teilchen */
  metalCharge: number[];
  nonmetalCharge: number[];
  done: boolean;
}

/** Zustand nach k Übergängen. */
export function transferState(s: SaltCase, k: number): TransferState {
  const plan = transferPlan(s);
  const n = Math.max(0, Math.min(plan.length, Math.round(k)));
  const metal = Array.from({ length: s.nc }, () => s.metal.z);
  const nonmetal = Array.from({ length: s.na }, () => s.nonmetal.z);
  for (let i = 0; i < n; i++) {
    metal[plan[i]!.from]! -= 1;
    nonmetal[plan[i]!.to]! += 1;
  }
  return {
    metal,
    nonmetal,
    metalCharge: metal.map((e) => s.metal.z - e),
    nonmetalCharge: nonmetal.map((e) => s.nonmetal.z - e),
    done: n === plan.length,
  };
}

/** Born-Haber für die Fälle mit Bildungsenthalpie im Kern, sonst null. */
export function saltEnergy(s: SaltCase): BornHaberCycle | null {
  if (!s.thermo) return null;
  const t = THERMO.find((x) => x.species === s.thermo);
  if (!t) return null;
  return bornHaber({
    metal: s.metal.symbol,
    nonmetal: s.nonmetal.symbol,
    cationCharge: s.qc as 1 | 2,
    anionCharge: -s.qa as 1 | 2,
    anions: s.na,
    dHf: t.dHf,
  });
}

/** Energie zum Bilden der gasförmigen Ionen aus den Elementen (Summe aller Stufen vor dem Gitter). */
export function ionFormationEnergy(c: BornHaberCycle): number {
  return c.steps.filter((x) => x.id !== 'lattice').reduce((a, b) => a + b.dH, 0);
}

/* ------------------------------------------------------------------ */
/* Formel: Ionen zusammensetzen                                        */
/* ------------------------------------------------------------------ */

export interface IonOption {
  id: string;
  /** Formel ohne Ladung wie in `parseFormula` */
  formula: string;
  charge: number;
  name: Localized;
  poly: boolean;
}

const simpleIon = (sym: string): IonOption => {
  const el = elementBySymbol(sym)!;
  const q = ionCharge(el);
  const stem = { F: L('Fluorid', 'fluoride'), Cl: L('Chlorid', 'chloride'), Br: L('Bromid', 'bromide'), O: L('Oxid', 'oxide'), S: L('Sulfid', 'sulfide'), N: L('Nitrid', 'nitride') }[sym];
  return { id: sym, formula: sym, charge: q, name: q > 0 ? L(`${el.name.de}-Ion`, `${el.name.en} ion`) : L(`${stem!.de}-Ion`, `${stem!.en} ion`), poly: false };
};

export const CATIONS: readonly IonOption[] = [...['Li', 'Na', 'K', 'Mg', 'Ca', 'Al'].map(simpleIon), { id: 'NH4', formula: 'NH4', charge: 1, name: L('Ammonium-Ion', 'ammonium ion'), poly: true }];

export const ANIONS: readonly IonOption[] = [
  ...['F', 'Cl', 'Br', 'O', 'S', 'N'].map(simpleIon),
  ...POLYATOMIC_IONS.filter((p) => p.charge < 0).map((p) => ({ id: p.formula, formula: p.formula, charge: p.charge, name: L(`${p.name.de}-Ion`, `${p.name.en} ion`), poly: true })),
];

export const COUNT_MAX = 6;

export function cationOption(id: string): IonOption {
  return CATIONS.find((c) => c.id === id) ?? CATIONS[1]!;
}
export function anionOption(id: string): IonOption {
  return ANIONS.find((c) => c.id === id) ?? ANIONS[1]!;
}

export interface FormulaCheck {
  /** Gesamtladung der gewählten Ionen */
  charge: number;
  neutral: boolean;
  /** neutral, aber nicht in kleinsten ganzen Zahlen */
  reducible: boolean;
  /** richtiges Verhältnis */
  counts: { cations: number; anions: number };
  /** Formel im Format von `parseFormula` (aus den gewählten Zahlen, gekürzt wenn neutral) */
  formula: string;
  name: Localized | null;
}

function gcd(a: number, b: number): number {
  return b === 0 ? a : gcd(b, a % b);
}

export function checkFormula(cat: IonOption, an: IonOption, nc: number, na: number): FormulaCheck {
  const c = Math.max(0, Math.round(nc));
  const a = Math.max(0, Math.round(na));
  const charge = c * cat.charge + a * an.charge;
  const neutral = charge === 0 && c > 0 && a > 0;
  const g = c > 0 && a > 0 ? gcd(c, a) : 1;
  const counts = saltCounts(cat.charge, an.charge);
  const formula = saltFormula(cat.formula, counts.cations, an.formula, counts.anions);
  return { charge, neutral, reducible: neutral && g > 1, counts, formula, name: saltName(cat.formula, an.formula) };
}

/** Typischer Fehler: Indizes = Ladungen ohne Kürzen (Kreuzregel ohne Kürzen), z. B. Mg2O2. */
export function crossUnreduced(cat: IonOption, an: IonOption): string {
  return saltFormula(cat.formula, Math.abs(an.charge), an.formula, cat.charge);
}

/* ------------------------------------------------------------------ */
/* Gitter                                                              */
/* ------------------------------------------------------------------ */

export const LATTICE_MIN = 2;
export const LATTICE_MAX = 5;

export interface LatticeIon {
  i: number;
  j: number;
  k: number;
  /** +1 Na⁺, −1 Cl⁻ */
  q: 1 | -1;
}

/**
 * Ionen eines würfelförmigen NaCl-Ausschnitts mit n Ionen je Kante. Na⁺, wo
 * i + j + k gerade ist. Mit `shift` ist die oberste Lage (k = n − 1) um einen
 * Ionenabstand in i-Richtung verschoben.
 */
export function latticeIons(n: number, shift = 0): LatticeIon[] {
  const size = Math.max(LATTICE_MIN, Math.min(LATTICE_MAX, Math.round(n)));
  const out: LatticeIon[] = [];
  for (let i = 0; i < size; i++)
    for (let j = 0; j < size; j++)
      for (let k = 0; k < size; k++) {
        const q = (i + j + k) % 2 === 0 ? 1 : -1;
        out.push({ i: k === size - 1 ? i + shift : i, j, k, q });
      }
  return out;
}

/** Nächste Nachbarn (Abstand 1) eines Ions im Ausschnitt. */
export function neighbours(ions: readonly LatticeIon[], idx: number): number[] {
  const a = ions[idx];
  if (!a) return [];
  const out: number[] = [];
  ions.forEach((b, k) => {
    if (k === idx) return;
    const d = Math.abs(a.i - b.i) + Math.abs(a.j - b.j) + Math.abs(a.k - b.k);
    const sameLine = (a.i === b.i ? 1 : 0) + (a.j === b.j ? 1 : 0) + (a.k === b.k ? 1 : 0);
    if (d === 1 && sameLine === 2) out.push(k);
  });
  return out;
}

/** Kontakte zwischen der obersten und der zweitobersten Lage: gleichnamig (abstoßend) und entgegengesetzt (anziehend). */
export function layerContacts(n: number, shift: number): { attract: number; repel: number } {
  const ions = latticeIons(n, shift);
  const size = Math.max(LATTICE_MIN, Math.min(LATTICE_MAX, Math.round(n)));
  let attract = 0;
  let repel = 0;
  for (const a of ions)
    if (a.k === size - 1)
      for (const b of ions)
        if (b.k === size - 2 && b.i === a.i && b.j === a.j) {
          if (a.q === b.q) repel++;
          else attract++;
        }
  return { attract, repel };
}

/** Ionen je Elementarzelle von NaCl: 8 Ecken · 1/8 + 6 Flächen · 1/2 = 4 Na⁺; 12 Kanten · 1/4 + 1 Mitte = 4 Cl⁻. */
export const UNIT_CELL = { cation: 8 / 8 + 6 / 2, anion: 12 / 4 + 1 };

/** Drehung und Projektion: Punkt im Gitter → Bildschirm (Parallelprojektion). */
export function project(p: { x: number; y: number; z: number }, yaw: number, pitch: number): { x: number; y: number; depth: number } {
  const cy = Math.cos(yaw);
  const sy = Math.sin(yaw);
  const x1 = p.x * cy - p.y * sy;
  const y1 = p.x * sy + p.y * cy;
  const cp = Math.cos(pitch);
  const sp = Math.sin(pitch);
  return { x: x1, y: -(p.z * cp - y1 * sp), depth: y1 * cp + p.z * sp };
}

/* ------------------------------------------------------------------ */
/* Eigenschaften                                                       */
/* ------------------------------------------------------------------ */

export type Phase = 'fest' | 'schmelze' | 'loesung';

/** Bewegliche Ionen und Leitfähigkeit je Zustand. */
export function conducts(phase: Phase): boolean {
  return phase !== 'fest';
}

export interface SaltPoint extends SaltMeltingPoint {
  /** Ionenabstand r⁺ + r⁻ in pm (Shannon) */
  distance: number;
  /** Ladungsprodukt |q⁺ · q⁻| */
  chargeProduct: number;
  /** Coulomb-Maß |q⁺ · q⁻| / (r⁺ + r⁻) · 100 (relativ, qualitativ) */
  coulomb: number;
}

function ionRadius(symbol: string, charge: number): number {
  const el = elementBySymbol(symbol);
  const r = el?.ions.find((i) => i.charge === charge)?.radius;
  if (r === undefined) throw new Error(`Kein Ionenradius: ${symbol}${charge}`);
  return r;
}

export const SALT_POINTS: readonly SaltPoint[] = SALT_MELTING_POINTS.map((s) => {
  const distance = ionRadius(s.cation, s.cationCharge) + ionRadius(s.anion, -s.anionCharge);
  const chargeProduct = s.cationCharge * s.anionCharge;
  return { ...s, distance, chargeProduct, coulomb: (chargeProduct / distance) * 100 };
});

export function saltPoint(formula: string): SaltPoint {
  return SALT_POINTS.find((s) => s.formula === formula) ?? SALT_POINTS.find((s) => s.formula === 'NaCl')!;
}

/** Rangkorrelation (Spearman) zwischen Coulomb-Maß und Schmelztemperatur – zeigt den Zusammenhang qualitativ. */
export function rankCorrelation(points: readonly SaltPoint[]): number {
  const rank = (xs: number[]) => {
    const order = xs.map((v, i) => ({ v, i })).sort((a, b) => a.v - b.v);
    const r = new Array<number>(xs.length);
    order.forEach((o, k) => (r[o.i] = k + 1));
    return r;
  };
  const a = rank(points.map((p) => p.coulomb));
  const b = rank(points.map((p) => p.meltingPoint));
  const n = points.length;
  const d2 = a.reduce((s, v, i) => s + (v - b[i]!) ** 2, 0);
  return 1 - (6 * d2) / (n * (n * n - 1));
}

/* ------------------------------------------------------------------ */
/* Übung                                                               */
/* ------------------------------------------------------------------ */

export type MistakeKind = 'right' | 'unreduced' | 'swapped' | 'one-one' | 'charge' | 'sign' | 'molecule' | 'solid' | 'count' | 'name' | 'size' | 'bracket' | 'energy';

export interface QuizOption {
  label: Localized;
  kind: MistakeKind;
}

export interface QuizTask {
  n: number;
  level: Level;
  text: Localized;
  options: QuizOption[];
  solution: Localized;
}

interface Built {
  text: Localized;
  right: Localized;
  wrong: QuizOption[];
  solution: Localized;
}

const pick = <T>(rnd: () => number, xs: readonly T[]): T => xs[Math.floor(rnd() * xs.length)]!;
const same = (s: string): Localized => ({ de: s, en: s });
export const numText = (x: number, lang: Lang) => formatNumber(Math.round(x), lang, { decimals: 0 });

function distinct(right: Localized, wrong: QuizOption[], spare: QuizOption[]): QuizOption[] {
  const seen = new Set([right.de]);
  const out: QuizOption[] = [];
  for (const w of [...wrong, ...spare]) {
    if (out.length === 3) break;
    if (seen.has(w.label.de)) continue;
    seen.add(w.label.de);
    out.push(w);
  }
  return out;
}

const fml = (f: string) => same(subscript(f));
const simpleCats = CATIONS.filter((c) => !c.poly);
const simpleAns = ANIONS.filter((c) => !c.poly);
const polyAns = ANIONS.filter((c) => c.poly);

const TEMPLATES: { level: Level; build: (rnd: () => number) => Built }[] = [
  {
    // Formel aus zwei einatomigen Ionen
    level: 'basic',
    build: (rnd) => {
      let cat = pick(rnd, simpleCats);
      let an = pick(rnd, simpleAns);
      // möglichst ein Fall mit Ausgleich
      if (cat.charge === -an.charge && rnd() < 0.6)
        cat = pick(
          rnd,
          simpleCats.filter((c) => c.charge !== -an.charge),
        );
      if (cat.charge === -an.charge)
        an = pick(
          rnd,
          simpleAns.filter((a) => a.charge !== -cat.charge),
        );
      const c = checkFormula(cat, an, 1, 1);
      const unreduced = crossUnreduced(cat, an);
      return {
        text: L(
          `Welche Verhältnisformel hat das Salz aus ${ionText(cat.formula, cat.charge)} und ${ionText(an.formula, an.charge)}?`,
          `What is the empirical formula of the salt made of ${ionText(cat.formula, cat.charge)} and ${ionText(an.formula, an.charge)}?`,
        ),
        right: fml(c.formula),
        wrong: distinct(
          fml(c.formula),
          [
            { label: fml(saltFormula(cat.formula, 1, an.formula, 1)), kind: 'one-one' },
            { label: fml(saltFormula(cat.formula, c.counts.anions, an.formula, c.counts.cations)), kind: 'swapped' },
            { label: fml(unreduced), kind: 'unreduced' },
          ],
          [
            { label: fml(saltFormula(cat.formula, c.counts.cations + 1, an.formula, c.counts.anions)), kind: 'charge' },
            { label: fml(saltFormula(cat.formula, c.counts.cations, an.formula, c.counts.anions + 1)), kind: 'charge' },
          ],
        ),
        solution: L(
          `Die Ladungen müssen sich ausgleichen: ${c.counts.cations} · (${signed(cat.charge)}) + ${c.counts.anions} · (${signed(an.charge)}) = 0. Also ${subscript(c.formula)}${c.name ? ` (${c.name.de})` : ''}.`,
          `The charges must balance: ${c.counts.cations} · (${signed(cat.charge)}) + ${c.counts.anions} · (${signed(an.charge)}) = 0. So ${subscript(c.formula)}${c.name ? ` (${c.name.en})` : ''}.`,
        ),
      };
    },
  },
  {
    // Ionenladung aus der Formel
    level: 'basic',
    build: (rnd) => {
      const s = pick(
        rnd,
        SALT_CASES.filter((x) => x.nc !== x.na || x.qc > 1),
      );
      const q = (k: number) => same(ionText(s.metal.symbol, k));
      return {
        text: L(
          `In ${subscript(s.formula)} hat das Anion die Ladung ${signed(s.qa)}. Welche Ladung hat das Kation?`,
          `In ${subscript(s.formula)} the anion has the charge ${signed(s.qa)}. What charge does the cation have?`,
        ),
        right: q(s.qc),
        wrong: distinct(
          q(s.qc),
          [
            { label: q(-s.qc), kind: 'sign' },
            { label: q(s.na), kind: 'count' },
            { label: q(-s.qa), kind: 'count' },
          ],
          [
            { label: q(s.qc + 1), kind: 'charge' },
            { label: q(Math.max(1, s.qc - 1) === s.qc ? s.qc + 2 : Math.max(1, s.qc - 1)), kind: 'charge' },
          ],
        ),
        solution: L(
          `${s.na} Anion${s.na === 1 ? '' : 'en'} · (${signed(s.qa)}) = ${signed(s.na * s.qa)}. Das gleich${s.nc === 1 ? 't' : 'en'} ${s.nc} Kation${s.nc === 1 ? '' : 'en'} aus: Ladung je Kation ${signed(s.qc)} → ${ionText(s.metal.symbol, s.qc)}.`,
          `${s.na} anion${s.na === 1 ? '' : 's'} · (${signed(s.qa)}) = ${signed(s.na * s.qa)}. ${s.nc} cation${s.nc === 1 ? ' balances' : 's balance'} this: charge per cation ${signed(s.qc)} → ${ionText(s.metal.symbol, s.qc)}.`,
        ),
      };
    },
  },
  {
    // Zahl der übertragenen Elektronen
    level: 'basic',
    build: (rnd) => {
      const s = pick(
        rnd,
        SALT_CASES.filter((x) => transferCount(x) > 1),
      );
      const t = transferCount(s);
      const e = (k: number) => L(`${k} Elektron${k === 1 ? '' : 'en'}`, `${k} electron${k === 1 ? '' : 's'}`);
      return {
        text: L(
          `Bei der Bildung einer Formeleinheit ${subscript(s.formula)} aus Atomen: Wie viele Elektronen gehen insgesamt vom ${s.metal.name.de} zum ${s.nonmetal.name.de} über?`,
          `When one formula unit of ${subscript(s.formula)} forms from atoms: how many electrons pass in total from ${s.metal.name.en.toLowerCase()} to ${s.nonmetal.name.en.toLowerCase()}?`,
        ),
        right: e(t),
        wrong: distinct(
          e(t),
          [
            { label: e(s.qc), kind: 'count' },
            { label: e(-s.qa), kind: 'count' },
            { label: e(s.qc - s.qa), kind: 'charge' },
          ],
          [
            { label: e(t + 1), kind: 'count' },
            { label: e(t * 2), kind: 'count' },
            { label: e(1), kind: 'count' },
            { label: e(t + 2), kind: 'count' },
          ],
        ),
        solution: L(
          `${s.nc} ${s.metal.name.de}-Atom${s.nc === 1 ? ' gibt' : 'e geben je'} ${s.qc} Elektron${s.qc === 1 ? '' : 'en'} ab: ${t}. ${s.na === 1 ? 'Das' : `Die ${s.na}`} ${s.nonmetal.name.de}-Atom${s.na === 1 ? ' nimmt' : 'e nehmen je'} ${-s.qa} auf: ebenfalls ${t}.`,
          `${s.nc} ${s.metal.name.en.toLowerCase()} atom${s.nc === 1 ? ' gives' : 's each give'} off ${s.qc} electron${s.qc === 1 ? '' : 's'}: ${t}. The ${s.na === 1 ? '' : `${s.na} `}${s.nonmetal.name.en.toLowerCase()} atom${s.na === 1 ? ' takes' : 's each take'} up ${-s.qa}: also ${t}.`,
        ),
      };
    },
  },
  {
    // Leitfähigkeit
    level: 'basic',
    build: (rnd) => {
      const ask = pick(rnd, ['fest', 'schmelze', 'loesung'] as const);
      const yes = L('leitet – Ionen sind beweglich', 'conducts – the ions can move');
      const no = L('leitet nicht – Ionen sitzen fest im Gitter', 'does not conduct – the ions are fixed in the lattice');
      const free = L('leitet – freie Elektronen wie im Metall', 'conducts – free electrons as in a metal');
      const mol = L('leitet nicht – Salz besteht aus Molekülen', 'does not conduct – salt consists of molecules');
      const what = { fest: L('festes Kochsalz', 'solid table salt'), schmelze: L('geschmolzenes Kochsalz', 'molten table salt'), loesung: L('Kochsalzlösung', 'salt solution') }[ask];
      const right = conducts(ask) ? yes : no;
      return {
        text: L(`Leitet ${what.de} den elektrischen Strom?`, `Does ${what.en} conduct electricity?`),
        right,
        wrong: [
          { label: conducts(ask) ? no : yes, kind: 'solid' },
          { label: free, kind: 'solid' },
          { label: mol, kind: 'molecule' },
        ],
        solution: L(
          'Strom braucht bewegliche geladene Teilchen. Im festen Salz sitzen die Ionen fest im Gitter; in der Schmelze und in der Lösung können sie wandern. Freie Elektronen gibt es im Salz nicht.',
          'Current needs mobile charged particles. In the solid salt the ions are fixed in the lattice; in the melt and in solution they can move. There are no free electrons in a salt.',
        ),
      };
    },
  },
  {
    // Name zur Formel
    level: 'basic',
    build: (rnd) => {
      const s = pick(rnd, SALT_CASES);
      const n = saltName(s.metal.symbol, s.nonmetal.symbol)!;
      const other = SALT_CASES.filter((x) => x.metal !== s.metal && x.nonmetal !== s.nonmetal);
      const o = pick(rnd, other);
      const wrongStem =
        s.nonmetal.symbol === 'O'
          ? L(`${s.metal.name.de}oxygenid`, `${s.metal.name.en.toLowerCase()} oxygenide`)
          : L(`${s.metal.name.de}${s.nonmetal.name.de.toLowerCase()}`, `${s.metal.name.en.toLowerCase()} ${s.nonmetal.name.en.toLowerCase()}`);
      return {
        text: L(`Wie heißt das Salz ${subscript(s.formula)}?`, `What is the name of the salt ${subscript(s.formula)}?`),
        right: n,
        wrong: distinct(
          n,
          [
            { label: wrongStem, kind: 'name' },
            { label: saltName(s.nonmetal.symbol === 'O' ? s.metal.symbol : o.metal.symbol, s.nonmetal.symbol === 'O' ? 'S' : s.nonmetal.symbol)!, kind: 'name' },
            { label: saltName(o.metal.symbol, o.nonmetal.symbol)!, kind: 'name' },
          ],
          [{ label: saltName(s.metal.symbol, s.nonmetal.symbol === 'Cl' ? 'F' : 'Cl')!, kind: 'name' }],
        ),
        solution: L(
          `Erst das Metall, dann das Anion mit der Endung -id: ${n.de}. Die Zahlen der Formel stehen im Namen nicht.`,
          `First the metal, then the anion ending in -ide: ${n.en}. The numbers in the formula do not appear in the name.`,
        ),
      };
    },
  },
  {
    // Schmelztemperatur vergleichen
    level: 'adv',
    build: (rnd) => {
      const pairsQ: [string, string][] = [
        ['NaCl', 'MgO'],
        ['NaF', 'NaI'],
        ['KCl', 'CaO'],
        ['LiF', 'KI'],
        ['NaBr', 'CaF2'],
        ['KF', 'KI'],
      ];
      const [a, b] = pick(rnd, pairsQ);
      const pa = saltPoint(a);
      const pb = saltPoint(b);
      const hi = pa.meltingPoint > pb.meltingPoint ? pa : pb;
      const lo = hi === pa ? pb : pa;
      return {
        text: L(`Welches Salz hat die höhere Schmelztemperatur: ${subscript(a)} oder ${subscript(b)}?`, `Which salt has the higher melting point: ${subscript(a)} or ${subscript(b)}?`),
        right: fml(hi.formula),
        wrong: [
          { label: fml(lo.formula), kind: 'size' },
          { label: L('beide gleich, alle Salze schmelzen gleich', 'both the same, all salts melt alike'), kind: 'size' },
          { label: L('das mit der größeren Formelmasse', 'the one with the larger formula mass'), kind: 'size' },
        ],
        solution: L(
          `${subscript(hi.formula)}: ${hi.meltingPoint} °C, ${subscript(lo.formula)}: ${lo.meltingPoint} °C. Je größer die Ladungen und je kleiner der Abstand der Ionen (${hi.distance} pm gegenüber ${lo.distance} pm), desto stärker die Anziehung im Gitter.`,
          `${subscript(hi.formula)}: ${hi.meltingPoint} °C, ${subscript(lo.formula)}: ${lo.meltingPoint} °C. The larger the charges and the smaller the distance between the ions (${hi.distance} pm versus ${lo.distance} pm), the stronger the attraction in the lattice.`,
        ),
      };
    },
  },
  {
    // Formel mit zusammengesetztem Ion
    level: 'adv',
    build: (rnd) => {
      const cat = pick(
        rnd,
        CATIONS.filter((c) => c.charge > 1 || c.poly),
      );
      const an = pick(
        rnd,
        polyAns.filter((a) => a.charge !== -cat.charge || a.charge < -1),
      );
      const c = checkFormula(cat, an, 1, 1);
      const noBracket =
        cat.formula + (c.counts.cations > 1 ? c.counts.cations : '') + (an.formula + (c.counts.anions > 1 ? c.counts.anions : ''));
      return {
        text: L(
          `Welche Formel hat das Salz aus ${ionText(cat.formula, cat.charge)} und ${ionText(an.formula, an.charge)}?`,
          `What is the formula of the salt made of ${ionText(cat.formula, cat.charge)} and ${ionText(an.formula, an.charge)}?`,
        ),
        right: fml(c.formula),
        wrong: distinct(
          fml(c.formula),
          [
            { label: fml(noBracket), kind: 'bracket' },
            { label: fml(saltFormula(cat.formula, 1, an.formula, 1)), kind: 'one-one' },
            { label: fml(saltFormula(cat.formula, c.counts.anions, an.formula, c.counts.cations)), kind: 'swapped' },
          ],
          [
            { label: fml(crossUnreduced(cat, an)), kind: 'unreduced' },
            { label: fml(saltFormula(cat.formula, c.counts.cations + 1, an.formula, c.counts.anions)), kind: 'charge' },
            { label: fml(saltFormula(cat.formula, c.counts.cations, an.formula, c.counts.anions + 1)), kind: 'charge' },
          ],
        ),
        solution: L(
          `Ladungsausgleich: ${c.counts.cations} · (${signed(cat.charge)}) + ${c.counts.anions} · (${signed(an.charge)}) = 0. Ein zusammengesetztes Ion bleibt als Ganzes; mehrere davon kommen in Klammern: ${subscript(c.formula)}${c.name ? ` (${c.name.de})` : ''}.`,
          `Charge balance: ${c.counts.cations} · (${signed(cat.charge)}) + ${c.counts.anions} · (${signed(an.charge)}) = 0. A polyatomic ion stays whole; several of them go in brackets: ${subscript(c.formula)}${c.name ? ` (${c.name.en})` : ''}.`,
        ),
      };
    },
  },
  {
    // Koordinationszahl / Elementarzelle
    level: 'adv',
    build: (rnd) => {
      const ask = pick(rnd, ['cn', 'cell'] as const);
      if (ask === 'cn')
        return {
          text: L('Wie viele Cl⁻-Ionen umgeben im Natriumchlorid-Gitter ein Na⁺-Ion im gleichen Abstand?', 'How many Cl⁻ ions surround a Na⁺ ion at the same distance in the sodium chloride lattice?'),
          right: same('6'),
          wrong: [
            { label: same('1'), kind: 'molecule' },
            { label: same('4'), kind: 'count' },
            { label: same('8'), kind: 'count' },
          ],
          solution: L(
            'Oben, unten, links, rechts, vorn und hinten: 6 Cl⁻. Umgekehrt ist jedes Cl⁻ von 6 Na⁺ umgeben (Koordinationszahl 6). Es gibt kein Cl⁻, das zu genau einem Na⁺ gehört.',
            'Above, below, left, right, front and back: 6 Cl⁻. Conversely each Cl⁻ is surrounded by 6 Na⁺ (coordination number 6). No Cl⁻ belongs to exactly one Na⁺.',
          ),
        };
      return {
        text: L('Wie viele Na⁺- und Cl⁻-Ionen gehören zu einer Elementarzelle des Natriumchlorid-Gitters?', 'How many Na⁺ and Cl⁻ ions belong to one unit cell of the sodium chloride lattice?'),
        right: L('je 4', '4 of each'),
        wrong: [
          { label: L('14 Na⁺ und 13 Cl⁻', '14 Na⁺ and 13 Cl⁻'), kind: 'count' },
          { label: L('je 1', '1 of each'), kind: 'molecule' },
          { label: L('je 8', '8 of each'), kind: 'count' },
        ],
        solution: L(
          'Ecken zählen 1/8, Flächen 1/2, Kanten 1/4, die Mitte ganz: Na⁺ 8 · 1/8 + 6 · 1/2 = 4; Cl⁻ 12 · 1/4 + 1 = 4. Verhältnis 1 : 1 wie in der Formel NaCl.',
          'Corners count 1/8, faces 1/2, edges 1/4, the centre fully: Na⁺ 8 · 1/8 + 6 · 1/2 = 4; Cl⁻ 12 · 1/4 + 1 = 4. Ratio 1 : 1 as in the formula NaCl.',
        ),
      };
    },
  },
  {
    // Sprödigkeit
    level: 'adv',
    build: () => ({
      text: L(
        'Warum zerspringt ein Salzkristall, wenn man mit dem Hammer darauf schlägt, während Metall sich verformt?',
        'Why does a salt crystal shatter when hit with a hammer, while a metal deforms?',
      ),
      right: L('Eine Schicht verrutscht, gleich geladene Ionen liegen nebeneinander und stoßen sich ab.', 'A layer slips, ions of the same charge lie next to each other and repel.'),
      wrong: [
        { label: L('Die Moleküle im Salz sind schwach gebunden.', 'The molecules in salt are weakly bound.'), kind: 'molecule' },
        { label: L('Der Schlag entfernt Elektronen, die Ionen werden neutral.', 'The blow removes electrons, the ions become neutral.'), kind: 'solid' },
        { label: L('Die Ionen ziehen sich nach dem Verschieben stärker an.', 'The ions attract each other more strongly after the shift.'), kind: 'sign' },
      ],
      solution: L(
        'Verschiebt sich eine Lage um einen Ionenabstand, liegen Na⁺ über Na⁺ und Cl⁻ über Cl⁻. Die Abstoßung trennt die Lagen: Der Kristall bricht entlang glatter Flächen. Im Metall halten die frei beweglichen Elektronen die Atomrümpfe auch nach dem Verschieben zusammen.',
        'If a layer shifts by one ion spacing, Na⁺ lies above Na⁺ and Cl⁻ above Cl⁻. The repulsion separates the layers: the crystal breaks along smooth faces. In a metal the freely moving electrons keep the atomic cores together even after a shift.',
      ),
    }),
  },
  {
    // Energiebilanz
    level: 'adv',
    build: (rnd) => {
      const s = pick(
        rnd,
        SALT_CASES.filter((x) => saltEnergy(x) !== null),
      );
      const c = saltEnergy(s)!;
      const ions = ionFormationEnergy(c);
      // gerundete Zahlen im Text ergeben manchmal 1 kJ/mol Unterschied
      const r0 = (x: number) => Math.sign(x) * Math.round(Math.abs(x));
      const eq = r0(c.steps[c.steps.length - 1]!.level) - r0(ions) === r0(c.lattice) ? '=' : '≈';
      const kj = (x: number) => ({ de: `${x > 0 ? '+' : '−'}${numText(Math.abs(x), 'de')} kJ/mol`, en: `${x > 0 ? '+' : '−'}${numText(Math.abs(x), 'en')} kJ/mol` });
      return {
        text: L(
          `Aus den Elementen gasförmige Ionen für ${subscript(s.formula)} zu bilden kostet ${kj(ions).de}. Die Bildungsenthalpie des Salzes ist ${kj(c.steps[c.steps.length - 1]!.level).de}. Wie viel Energie wird beim Zusammentreten der Ionen zum Gitter frei?`,
          `Forming gaseous ions for ${subscript(s.formula)} from the elements costs ${kj(ions).en}. The enthalpy of formation of the salt is ${kj(c.steps[c.steps.length - 1]!.level).en}. How much energy is released when the ions come together to form the lattice?`,
        ),
        right: kj(c.lattice),
        wrong: distinct(
          kj(c.lattice),
          [
            { label: kj(-c.lattice), kind: 'energy' },
            { label: kj(c.steps[c.steps.length - 1]!.level), kind: 'energy' },
            { label: kj(-ions), kind: 'energy' },
          ],
          [{ label: kj(c.lattice / 2), kind: 'energy' }],
        ),
        solution: L(
          `Gitterenthalpie = Bildungsenthalpie − Energie der Ionenbildung = ${kj(c.steps[c.steps.length - 1]!.level).de} − (${kj(ions).de}) ${eq} ${kj(c.lattice).de}. Die Ionenbildung allein kostet Energie; erst das Gitter macht die Reaktion insgesamt exotherm.`,
          `Lattice enthalpy = enthalpy of formation − energy of ion formation = ${kj(c.steps[c.steps.length - 1]!.level).en} − (${kj(ions).en}) ${eq} ${kj(c.lattice).en}. Ion formation alone costs energy; only the lattice makes the reaction exothermic overall.`,
        ),
      };
    },
  },
];

/** Feste Aufgabe je Nummer; „Einstieg“ nur Grundaufgaben, „Vertieft“ alle im Wechsel. */
export function quizTask(n: number, level: Level): QuizTask {
  const pool = TEMPLATES.filter((t) => level === 'adv' || t.level === 'basic');
  const k = Math.max(1, Math.floor(n));
  const rnd = seededRandom(4848 + k * 7919 + (level === 'adv' ? 31 : 0));
  const tpl = pool[(k - 1) % pool.length]!;
  const b = tpl.build(rnd);
  const options: QuizOption[] = [{ label: b.right, kind: 'right' }, ...b.wrong];
  for (let i = options.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [options[i], options[j]] = [options[j]!, options[i]!];
  }
  return { n: k, level: tpl.level, text: b.text, options, solution: b.solution };
}

export const QUIZ_TEMPLATE_COUNT = { basic: TEMPLATES.filter((t) => t.level === 'basic').length, all: TEMPLATES.length };

export const MISTAKE_TEXT: Record<MistakeKind, Localized> = {
  right: L('Richtig!', 'Correct!'),
  unreduced: L('Die Ladungen gleichen sich aus, aber das Verhältnis muss noch gekürzt werden.', 'The charges balance, but the ratio still has to be reduced.'),
  swapped: L('Zahlen vertauscht: Prüfe, ob die Gesamtladung wirklich null ist.', 'Numbers swapped: check whether the total charge really is zero.'),
  'one-one': L('Nicht immer 1 : 1 – die Ladungen müssen sich ausgleichen.', 'Not always 1 : 1 – the charges must balance.'),
  charge: L('Die Gesamtladung ist nicht null.', 'The total charge is not zero.'),
  sign: L('Vorzeichen prüfen: Metalle bilden positive Ionen.', 'Check the sign: metals form positive ions.'),
  molecule: L('Salze bestehen nicht aus Molekülen, sondern aus einem Gitter von Ionen.', 'Salts do not consist of molecules but of a lattice of ions.'),
  solid: L('Leiten können nur bewegliche geladene Teilchen – im festen Salz sitzen die Ionen fest.', 'Only mobile charged particles can conduct – in the solid salt the ions are fixed.'),
  count: L('Zahl der Teilchen und Ladung nicht verwechseln.', 'Do not mix up the number of particles and the charge.'),
  name: L('Name: Metall zuerst, dann das Anion mit -id; Zahlen und Ladungen stehen nicht im Namen.', 'Name: metal first, then the anion with -ide; numbers and charges are not part of the name.'),
  size: L(
    'Entscheidend sind Ladungen und Abstand der Ionen: hohe Ladung und kleine Ionen → stärkere Anziehung.',
    'What matters are the charges and the distance of the ions: high charge and small ions → stronger attraction.',
  ),
  bracket: L('Mehrere zusammengesetzte Ionen kommen in Klammern; das Ion selbst wird nicht verändert.', 'Several polyatomic ions go in brackets; the ion itself is not changed.'),
  energy: L(
    'Energiebilanz prüfen: Gitterenthalpie = Bildungsenthalpie − Energie der Ionenbildung (negativ = frei).',
    'Check the energy balance: lattice enthalpy = enthalpy of formation − energy of ion formation (negative = released).',
  ),
};
