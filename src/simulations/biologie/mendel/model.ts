/**
 * Rechenlogik „Mendelsche Regeln“ (ohne Zeichnen).
 *
 * Allele: Großbuchstabe dominant, Kleinbuchstabe rezessiv, das dominante steht vorn
 * (Aa, nie aA). Zufall nur mit `seededRandom`.
 */
import { seededRandom } from '../../../sim-core';
import type { BiText } from '../../../sim-core/bio';

export type Trait = 'bluete' | 'farbe' | 'form';
export type Geno = 'AA' | 'Aa' | 'aa';
export const GENOS: readonly Geno[] = ['AA', 'Aa', 'aa'];

const L = (de: string, en: string): BiText => ({ de, en });

export const TRAITS: Record<Trait, { name: BiText; dom: BiText; rez: BiText; unit: BiText }> = {
  bluete: { name: L('Blütenfarbe', 'flower colour'), dom: L('lila Blüte', 'purple flower'), rez: L('weiße Blüte', 'white flower'), unit: L('Pflanzen', 'plants') },
  farbe: { name: L('Samenfarbe', 'seed colour'), dom: L('gelber Samen', 'yellow seed'), rez: L('grüner Samen', 'green seed'), unit: L('Samen', 'seeds') },
  form: { name: L('Samenform', 'seed shape'), dom: L('runder Samen', 'round seed'), rez: L('kantiger Samen', 'wrinkled seed'), unit: L('Samen', 'seeds') },
};

/* ------------------------------------------------------------------ */
/* Ein Merkmal                                                         */
/* ------------------------------------------------------------------ */

/** Reihenfolge der Allele: A vor B vor 0 bzw. R vor W; Großbuchstabe vor Kleinbuchstabe. */
const RANK = 'AaBbRW0';
export function orderAlleles(a: string, b: string): string {
  return RANK.indexOf(a) <= RANK.indexOf(b) ? a + b : b + a;
}

/** Die beiden Allele eines Genotyps = seine zwei möglichen Keimzellen */
export function alleles(g: string): [string, string] {
  return [g[0]!, g[1]!];
}

/** Die vier Felder des Kreuzungsschemas: Spalten = Keimzellen von p1, Zeilen = von p2 */
export function square(p1: string, p2: string): string[][] {
  return alleles(p2).map((row) => alleles(p1).map((col) => orderAlleles(col, row)));
}

export function countBy(items: readonly string[]): Map<string, number> {
  const m = new Map<string, number>();
  for (const i of items) m.set(i, (m.get(i) ?? 0) + 1);
  return m;
}

export const isDominant = (g: string): boolean => g.includes('A');

export function gcd(a: number, b: number): number {
  return b ? gcd(b, a % b) : a;
}

/** Zahlen als kleinstmögliches Verhältnis, Nullen bleiben (4, 0 → 1, 0) */
export function reduceRatio(values: readonly number[]): number[] {
  const d = values.reduce((acc, v) => gcd(acc, v), 0) || 1;
  return values.map((v) => v / d);
}

export interface Cross {
  /** Anzahl je Genotyp von 4 Feldern, in der Reihenfolge AA, Aa, aa */
  geno: [number, number, number];
  dom: number;
  rez: number;
}

export function cross(p1: Geno, p2: Geno): Cross {
  const cells = square(p1, p2).flat();
  const c = countBy(cells);
  const geno: [number, number, number] = [c.get('AA') ?? 0, c.get('Aa') ?? 0, c.get('aa') ?? 0];
  return { geno, dom: geno[0] + geno[1], rez: geno[2] };
}

/* ------------------------------------------------------------------ */
/* Zufall                                                              */
/* ------------------------------------------------------------------ */

/** n Nachkommen ziehen: je Elternteil eines der beiden Allele mit gleicher Wahrscheinlichkeit. Die ersten k bleiben bei größerem n gleich. */
export function drawOffspring(p1: string, p2: string, n: number, seed: number): string[] {
  const rand = seededRandom(seed * 2654435 + 17);
  const a = alleles(p1);
  const b = alleles(p2);
  const out: string[] = [];
  for (let i = 0; i < n; i++) {
    const x = a[rand() < 0.5 ? 0 : 1];
    const y = b[rand() < 0.5 ? 0 : 1];
    out.push(orderAlleles(x, y));
  }
  return out;
}

/** Wahrscheinlichkeit für genau k von n mit Einzelwahrscheinlichkeit p */
export function binomial(n: number, k: number, p: number): number {
  let c = 1;
  for (let i = 1; i <= k; i++) c = (c * (n - k + i)) / i;
  return c * p ** k * (1 - p) ** (n - k);
}

/** Wahrscheinlichkeit, dass von vier Nachkommen aus Aa × Aa genau 3 : 1 auftritt */
export const P_FOUR_3_TO_1 = binomial(4, 3, 0.75);

/** χ² für beobachtete Zahlen gegen ein erwartetes Verhältnis */
export function chiSquare(observed: readonly number[], ratio: readonly number[]): number {
  const n = observed.reduce((a, b) => a + b, 0);
  const sum = ratio.reduce((a, b) => a + b, 0);
  return observed.reduce((acc, o, i) => {
    const e = (n * ratio[i]!) / sum;
    return acc + (e > 0 ? (o - e) ** 2 / e : 0);
  }, 0);
}

/** Mendels Ergebnisse in der F2 (aus seinen Versuchen mit Erbsen) */
export const MENDEL = {
  form: { dom: 5474, rez: 1850 },
  farbe: { dom: 6022, rez: 2001 },
  /** rund gelb, kantig gelb, rund grün, kantig grün */
  di: [315, 101, 108, 32] as const,
};

/* ------------------------------------------------------------------ */
/* Intermediär und kodominant                                          */
/* ------------------------------------------------------------------ */

export type FlowerGeno = 'RR' | 'RW' | 'WW';
export type BloodGeno = 'AA' | 'A0' | 'BB' | 'B0' | 'AB' | '00';
export type FlowerColor = 'rot' | 'rosa' | 'weiss';
export type BloodType = 'A' | 'B' | 'AB' | '0';

export const flowerColor = (g: string): FlowerColor => (g === 'RR' ? 'rot' : g === 'WW' ? 'weiss' : 'rosa');

export function bloodType(g: string): BloodType {
  const a = g.includes('A');
  const b = g.includes('B');
  return a && b ? 'AB' : a ? 'A' : b ? 'B' : '0';
}

/* ------------------------------------------------------------------ */
/* Rückkreuzung (Testkreuzung mit aa)                                  */
/* ------------------------------------------------------------------ */

/** Genotyp der unbekannten Pflanze Nummer g: AA oder Aa (beide zeigen das dominante Merkmal) */
export function unknownGeno(g: number): 'AA' | 'Aa' {
  return seededRandom(g * 7919 + 3)() < 0.5 ? 'AA' : 'Aa';
}

export function testOffspring(g: number, n: number): string[] {
  return drawOffspring(unknownGeno(g), 'aa', n, g * 31 + 5);
}

/** Wahrscheinlichkeit, dass bei einer Aa-Pflanze alle n Nachkommen das dominante Merkmal zeigen */
export const probAllDominant = (n: number): number => 0.5 ** n;

/* ------------------------------------------------------------------ */
/* Zwei Merkmale                                                       */
/* ------------------------------------------------------------------ */

export type DiGeno = 'AaBb' | 'aabb' | 'AABB' | 'AAbb' | 'aaBB';
export const DI_GENOS: readonly DiGeno[] = ['AaBb', 'aabb', 'AABB', 'AAbb', 'aaBB'];

/**
 * Keimzellen eines Genotyps. Ungekoppelt: alle vier Kombinationen (auch gleiche doppelt).
 * Gekoppelt (vollständig, ohne Crossing-over): nur die beiden elterlichen Kombinationen;
 * bei AaBb in der Anordnung AB/ab.
 */
export function diGametes(g: string, linked: boolean): string[] {
  const a = [g[0]!, g[1]!];
  const b = [g[2]!, g[3]!];
  if (linked) return g === 'AaBb' ? ['AB', 'ab'] : [a[0]! + b[0]!, a[1]! + b[1]!];
  return [a[0]! + b[0]!, a[0]! + b[1]!, a[1]! + b[0]!, a[1]! + b[1]!];
}

export function combineDi(x: string, y: string): string {
  return orderAlleles(x[0]!, y[0]!) + orderAlleles(x[1]!, y[1]!);
}

/** Klassen in der Reihenfolge 9 : 3 : 3 : 1: gelb rund, gelb kantig, grün rund, grün kantig */
export function diClass(g: string): 0 | 1 | 2 | 3 {
  const yellow = g.includes('A');
  const round = g.includes('B');
  return yellow ? (round ? 0 : 1) : round ? 2 : 3;
}

export interface DiCross {
  cols: string[];
  rows: string[];
  cells: string[][];
  /** Anzahl Felder je Klasse */
  counts: [number, number, number, number];
}

export function diCross(p1: string, p2: string, linked: boolean): DiCross {
  const cols = diGametes(p1, linked);
  const rows = diGametes(p2, linked);
  const cells = rows.map((r) => cols.map((c) => combineDi(c, r)));
  const counts: [number, number, number, number] = [0, 0, 0, 0];
  for (const g of cells.flat()) counts[diClass(g)]++;
  return { cols, rows, cells, counts };
}

/* ------------------------------------------------------------------ */
/* Stammbaum                                                           */
/* ------------------------------------------------------------------ */

export interface Person {
  id: number;
  sex: 'm' | 'f';
  affected: boolean;
  /** Generation ab 0 */
  gen: number;
  /** Lage waagrecht, 0 … 1 */
  x: number;
  parents?: [number, number];
}

export type Inheritance = 'dom' | 'rez';
export type Answer = Inheritance | 'beide';

const P = (id: number, sex: 'm' | 'f', affected: boolean, gen: number, x: number, parents?: [number, number]): Person => ({ id, sex, affected, gen, x, parents });

/** Erfundene Familien mit einem erfundenen Merkmal (autosomal angenommen). Eltern stehen vor ihren Kindern. */
export const PEDIGREES: readonly (readonly Person[])[] = [
  [P(1, 'm', false, 0, 0.35), P(2, 'f', false, 0, 0.65), P(3, 'f', true, 1, 0.2, [1, 2]), P(4, 'm', false, 1, 0.5, [1, 2]), P(5, 'f', false, 1, 0.8, [1, 2])],
  [P(1, 'm', true, 0, 0.35), P(2, 'f', true, 0, 0.65), P(3, 'm', false, 1, 0.2, [1, 2]), P(4, 'f', true, 1, 0.5, [1, 2]), P(5, 'f', true, 1, 0.8, [1, 2])],
  [P(1, 'm', true, 0, 0.3), P(2, 'f', false, 0, 0.55), P(3, 'f', true, 1, 0.42, [1, 2]), P(4, 'm', false, 1, 0.15, [1, 2]), P(5, 'm', false, 1, 0.7), P(6, 'f', false, 2, 0.45, [3, 5]), P(7, 'm', true, 2, 0.75, [3, 5])],
  [P(1, 'm', false, 0, 0.3), P(2, 'f', false, 0, 0.55), P(3, 'm', true, 1, 0.42, [1, 2]), P(4, 'f', false, 1, 0.15, [1, 2]), P(5, 'f', false, 1, 0.7), P(6, 'f', false, 2, 0.45, [3, 5]), P(7, 'm', false, 2, 0.75, [3, 5])],
  [P(1, 'm', true, 0, 0.25), P(2, 'f', false, 0, 0.5), P(3, 'f', true, 1, 0.38, [1, 2]), P(4, 'm', false, 1, 0.12, [1, 2]), P(5, 'm', true, 1, 0.64), P(6, 'm', false, 2, 0.28, [3, 5]), P(7, 'f', true, 2, 0.52, [3, 5]), P(8, 'm', true, 2, 0.76, [3, 5])],
  [P(1, 'm', false, 0, 0.3), P(2, 'f', true, 0, 0.55), P(3, 'f', false, 1, 0.42, [1, 2]), P(4, 'm', false, 1, 0.15, [1, 2]), P(5, 'm', false, 1, 0.7), P(6, 'm', true, 2, 0.45, [3, 5]), P(7, 'f', false, 2, 0.75, [3, 5])],
  [P(1, 'm', false, 0, 0.3), P(2, 'f', true, 0, 0.55), P(3, 'm', true, 1, 0.42, [1, 2]), P(4, 'f', false, 1, 0.15, [1, 2]), P(5, 'f', false, 1, 0.7), P(6, 'f', false, 2, 0.45, [3, 5]), P(7, 'm', true, 2, 0.75, [3, 5])],
  [P(1, 'm', true, 0, 0.3), P(2, 'f', true, 0, 0.55), P(3, 'm', false, 1, 0.15, [1, 2]), P(4, 'f', true, 1, 0.42, [1, 2]), P(5, 'm', false, 1, 0.7), P(6, 'f', true, 2, 0.45, [4, 5]), P(7, 'm', false, 2, 0.75, [4, 5])],
];

/**
 * Mögliche Genotypen je Person, wenn das Merkmal dominant bzw. rezessiv vererbt wird
 * (Gen auf einem Autosom, keine Mutation, jeder Träger zeigt das Merkmal). `null`: unmöglich.
 */
export function pedigreeGenotypes(ped: readonly Person[], mode: Inheritance): Map<number, Set<Geno>> | null {
  const domGenos: Geno[] = ['AA', 'Aa'];
  const options = (p: Person): Geno[] => (mode === 'dom' ? (p.affected ? domGenos : ['aa']) : p.affected ? ['aa'] : domGenos);
  const chosen = new Map<number, Geno>();
  const seen = new Map<number, Set<Geno>>(ped.map((p) => [p.id, new Set<Geno>()]));
  let found = false;
  const visit = (i: number): void => {
    if (i === ped.length) {
      found = true;
      for (const [id, g] of chosen) seen.get(id)!.add(g);
      return;
    }
    const p = ped[i]!;
    for (const g of options(p)) {
      if (p.parents) {
        const kids = square(chosen.get(p.parents[0])!, chosen.get(p.parents[1])!).flat();
        if (!kids.includes(g)) continue;
      }
      chosen.set(p.id, g);
      visit(i + 1);
      chosen.delete(p.id);
    }
  };
  visit(0);
  return found ? seen : null;
}

export function pedigreeAnswer(ped: readonly Person[]): Answer {
  const d = pedigreeGenotypes(ped, 'dom') !== null;
  const r = pedigreeGenotypes(ped, 'rez') !== null;
  return d && r ? 'beide' : d ? 'dom' : 'rez';
}

/** Die entscheidende Familie (Eltern und Kind), die einen Erbgang ausschließt */
export function keyFamily(ped: readonly Person[]): { parents: [number, number]; child: number } | null {
  const by = new Map(ped.map((p) => [p.id, p]));
  for (const c of ped) {
    if (!c.parents) continue;
    const a = by.get(c.parents[0])!;
    const b = by.get(c.parents[1])!;
    if (a.affected === b.affected && c.affected !== a.affected) return { parents: c.parents, child: c.id };
  }
  return null;
}
