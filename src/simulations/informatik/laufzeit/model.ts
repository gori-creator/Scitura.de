/**
 * Rechenlogik: kleine Programme mit einer markierten Zeile, drei Fälle über
 * alle Eingaben, Auswahl von Kisten (finden und prüfen).
 */
import { seededRandom } from '../../../sim-core';
import { quickCount, runSource, runSort } from '../../../sim-core/info';
import type { Growth } from './growth';

/* ------------------------------------------------------------------ */
/* Schritte zählen                                                     */
/* ------------------------------------------------------------------ */

export const PROGRAMS = ['formel', 'schleife', 'zwei', 'doppelt', 'paare', 'halb', 'nhalb', 'auswahl'] as const;
export type ProgramId = (typeof PROGRAMS)[number];

export interface Program {
  /** Programm ohne die erste Zeile `n = …`. */
  body: readonly string[];
  /** Gezählte Zeilen (1-basiert, mit `n = …` als Zeile 1). */
  marks: readonly number[];
  formula: string;
  growth: Growth;
  count: (n: number) => number;
}
const halvings = (n: number): number => Math.floor(Math.log2(Math.max(1, n)) + 1e-9);
export const PROGRAM: Record<ProgramId, Program> = {
  formel: { body: ['s = n * (n + 1) // 2', 'print(s)'], marks: [2], formula: '1', growth: 'eins', count: () => 1 },
  schleife: { body: ['s = 0', 'for i in range(1, n + 1):', '    s = s + i', 'print(s)'], marks: [4], formula: 'n', growth: 'n', count: (n) => n },
  zwei: {
    body: ['s = 0', 'for i in range(1, n + 1):', '    s = s + i', 'for i in range(1, n + 1):', '    s = s + i * i', 'print(s)'],
    marks: [4, 6],
    formula: '2 · n',
    growth: 'n',
    count: (n) => 2 * n,
  },
  doppelt: { body: ['s = 0', 'for i in range(n):', '    for j in range(n):', '        s = s + i * j', 'print(s)'], marks: [5], formula: 'n²', growth: 'n2', count: (n) => n * n },
  paare: {
    body: ['s = 0', 'for i in range(n):', '    for j in range(i + 1, n):', '        s = s + 1', 'print(s)'],
    marks: [5],
    formula: 'n · (n − 1) / 2',
    growth: 'n2',
    count: (n) => (n * (n - 1)) / 2,
  },
  halb: { body: ['s = 0', 'k = n', 'while k > 1:', '    k = k // 2', '    s = s + 1', 'print(s)'], marks: [5], formula: '⌊log₂ n⌋', growth: 'log', count: halvings },
  nhalb: {
    body: ['s = 0', 'for i in range(n):', '    k = n', '    while k > 1:', '        k = k // 2', '        s = s + 1', 'print(s)'],
    marks: [6],
    formula: 'n · ⌊log₂ n⌋',
    growth: 'nlog',
    count: (n) => n * halvings(n),
  },
  auswahl: {
    body: ['def wege(k):', '    if k == 0:', '        return 1', '    return wege(k - 1) + wege(k - 1)', 'print(wege(n))'],
    marks: [4],
    formula: '2ⁿ',
    growth: '2n',
    count: (n) => 2 ** n,
  },
};
/** Größtes n für Programm „auswahl“ (sonst 16). */
export const MAX_SET = 8;
export const MAX_COUNT_N = 16;
export const programCode = (id: ProgramId, n: number): string => [`n = ${n}`, ...PROGRAM[id].body].join('\n');

/** Verdopplungstest: Was wird aus der Schrittzahl, wenn n doppelt so groß ist? */
export const DOUBLINGS = ['gleich', 'eins', 'doppelt', 'mehr', 'vier', 'quadrat'] as const;
export type Doubling = (typeof DOUBLINGS)[number];
export const DOUBLE_OF: Record<Growth, Doubling> = { eins: 'gleich', log: 'eins', n: 'doppelt', nlog: 'mehr', n2: 'vier', '2n': 'quadrat' };

/** Punktbild: jede Ausführung der markierten Zeile ist ein Feld. */
export interface Dots {
  cols: number;
  rows: number;
  cells: { x: number; y: number; tone: number }[];
}
export function dotsOf(id: ProgramId, n: number): Dots {
  const cells: Dots['cells'] = [];
  const h = halvings(n);
  if (id === 'formel') return { cols: 1, rows: 1, cells: [{ x: 0, y: 0, tone: 0 }] };
  if (id === 'schleife') for (let x = 0; x < n; x++) cells.push({ x, y: 0, tone: 0 });
  if (id === 'zwei') for (let y = 0; y < 2; y++) for (let x = 0; x < n; x++) cells.push({ x, y, tone: y });
  if (id === 'doppelt') for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) cells.push({ x, y, tone: 0 });
  if (id === 'paare') for (let y = 0; y < n; y++) for (let x = y + 1; x < n; x++) cells.push({ x, y, tone: 0 });
  if (id === 'halb') for (let x = 0; x < h; x++) cells.push({ x, y: 0, tone: 0 });
  if (id === 'nhalb') for (let y = 0; y < n; y++) for (let x = 0; x < h; x++) cells.push({ x, y, tone: 0 });
  if (id === 'auswahl') {
    const cols = 2 ** Math.ceil(n / 2);
    // Farbe wechselt mit jeder Verdopplung: 1, 1, 2, 4, 8, …
    for (let i = 0; i < 2 ** n; i++) cells.push({ x: i % cols, y: Math.floor(i / cols), tone: i === 0 ? 0 : (Math.floor(Math.log2(i)) + 1) % 2 });
    return { cols, rows: 2 ** Math.floor(n / 2), cells };
  }
  const rows = id === 'schleife' || id === 'halb' ? 1 : id === 'zwei' ? 2 : n;
  return { cols: Math.max(1, id === 'halb' || id === 'nhalb' ? h : n), rows, cells };
}
/** Zahl der Ausführungen im echten Lauf (Gegenprobe, Tests). */
export function countByRun(id: ProgramId, n: number): { count: number; output: string[] } {
  const p = PROGRAM[id];
  // Jede gezählte Zeile bekommt eine Ausgabe davor
  const lines = programCode(id, n).split('\n');
  const probe = lines.flatMap((l, i) => (p.marks.includes(i + 1) ? [`${/^ */.exec(l)![0]}print("*")`, l] : [l]));
  const out = runSource(probe.join('\n'), { maxSteps: 60000, maxOutput: 5000 }).output;
  return { count: out.filter((x) => x === '*').length, output: out.filter((x) => x !== '*') };
}

/* ------------------------------------------------------------------ */
/* Drei Fälle                                                          */
/* ------------------------------------------------------------------ */

export const CASE_ALGOS = ['linear', 'binaer', 'insertion', 'quick'] as const;
export type CaseAlgo = (typeof CASE_ALGOS)[number];
export const isSearch = (a: CaseAlgo): boolean => a === 'linear' || a === 'binaer';
/** Zahl der Werte: Suchen bis 16, Sortieren bis 7 (alle Reihenfolgen!). */
export const caseN = (a: CaseAlgo, n: number): number => (isSearch(a) ? Math.min(16, n) : Math.min(7, n));

/** Verglichene Plätze bei Binary Search nach dem Wert auf Platz `target`. */
export function binaryPath(n: number, target: number): number[] {
  const path: number[] = [];
  let [lo, hi] = [0, n - 1];
  while (lo <= hi) {
    const m = Math.floor((lo + hi) / 2);
    path.push(m);
    if (m === target) break;
    if (m < target) lo = m + 1;
    else hi = m - 1;
  }
  return path;
}
/** Vergleiche von Insertion Sort. */
export function insertionCount(list: readonly number[]): number {
  let cmp = 0;
  const f = [...list];
  for (let i = 1; i < f.length; i++) {
    const x = f[i]!;
    let j = i;
    while (j > 0) {
      cmp++;
      if (f[j - 1]! <= x) break;
      f[j] = f[j - 1]!;
      j--;
    }
    f[j] = x;
  }
  return cmp;
}
/** Alle Reihenfolgen von 1 … n in fester Reihenfolge. */
export function permutations(n: number): number[][] {
  let list: number[][] = [[]];
  for (let k = 0; k < n; k++)
    list = list.flatMap((p) =>
      Array.from({ length: n }, (_, i) => i + 1)
        .filter((x) => !p.includes(x))
        .map((x) => [...p, x]),
    );
  return list;
}

export interface Bar {
  /** Zahl der Vergleiche. */
  cmp: number;
  /** So viele Eingaben brauchen genau `cmp` Vergleiche. */
  inputs: number;
  /** Beispiel: gesuchter Platz (Suchen) oder Reihenfolge (Sortieren). */
  example: number[];
}
export interface Cases {
  algo: CaseAlgo;
  n: number;
  bars: Bar[];
  total: number;
  best: number;
  worst: number;
  mean: number;
}
const cache = new Map<string, Cases>();
export function casesOf(algo: CaseAlgo, wanted: number): Cases {
  const n = caseN(algo, wanted);
  const key = `${algo}${n}`;
  const known = cache.get(key);
  if (known) return known;
  const bars = new Map<number, Bar>();
  const add = (cmp: number, example: number[]) => {
    const b = bars.get(cmp);
    if (b) b.inputs++;
    else bars.set(cmp, { cmp, inputs: 1, example });
  };
  if (isSearch(algo)) for (let t = 0; t < n; t++) add(algo === 'linear' ? t + 1 : binaryPath(n, t).length, [t]);
  else for (const p of permutations(n)) add(algo === 'insertion' ? insertionCount(p) : quickCount(p, 'letztes').cmp, p);
  const list = [...bars.values()].sort((a, b) => a.cmp - b.cmp);
  const total = list.reduce((s, b) => s + b.inputs, 0);
  const result: Cases = { algo, n, bars: list, total, best: list[0]!.cmp, worst: list[list.length - 1]!.cmp, mean: list.reduce((s, b) => s + b.cmp * b.inputs, 0) / total };
  cache.set(key, result);
  return result;
}
/** Vergleiche von Insertion Sort im Kern (Gegenprobe in den Tests). */
export const insertionByCore = (list: readonly number[]): number => runSort('insertion', list).counters.comparisons ?? 0;
/** Werte in der Liste beim Suchen: aufsteigend, alle verschieden. */
export const searchList = (n: number): number[] => Array.from({ length: n }, (_, i) => 3 + i * 5 + ((i * 7) % 4));

/* ------------------------------------------------------------------ */
/* Finden und prüfen                                                   */
/* ------------------------------------------------------------------ */

export interface Puzzle {
  weights: number[];
  target: number;
  solvable: boolean;
}
export const MIN_BOXES = 4;
export const MAX_BOXES = 8;
export const sumOf = (weights: readonly number[], mask: number): number => weights.reduce((s, w, i) => (mask & (1 << i) ? s + w : s), 0);
export const countOf = (mask: number): number => mask.toString(2).replace(/0/g, '').length;
/**
 * Kisten (20 bis 99 kg, alle verschieden) und Ziel. `solvable`: Summe einer
 * zufälligen Auswahl aus etwa der Hälfte. Sonst die nicht erreichbare Zahl, die
 * der halben Gesamtsumme am nächsten liegt.
 */
export function makePuzzle(n: number, seed: number, solvable: boolean): Puzzle {
  const rand = seededRandom(seed * 101 + n * 13);
  const weights: number[] = [];
  while (weights.length < n) {
    const w = 20 + Math.floor(rand() * 80);
    if (!weights.includes(w)) weights.push(w);
  }
  if (solvable) {
    const order = weights.map((_, i) => ({ i, r: rand() })).sort((a, b) => a.r - b.r);
    // Die letzte Kiste ist immer dabei, damit das Durchprobieren nicht sofort trifft
    const mask = order.slice(0, Math.max(2, Math.floor(n / 2))).reduce((m, { i }) => m | (1 << i), 1 << (n - 1));
    return { weights, target: sumOf(weights, mask), solvable };
  }
  const reach = new Set(Array.from({ length: 2 ** n }, (_, m) => sumOf(weights, m)));
  const half = Math.round(weights.reduce((s, w) => s + w, 0) / 2);
  for (let d = 0; ; d++) for (const t of [half - d, half + d]) if (!reach.has(t)) return { weights, target: t, solvable };
}
/** So viele Auswahlen werden der Reihe nach geprüft, bis eine passt (sonst alle). */
export function tries(p: Puzzle): { count: number; found: number | null } {
  const all = 2 ** p.weights.length;
  for (let m = 0; m < all; m++) if (sumOf(p.weights, m) === p.target) return { count: m + 1, found: m };
  return { count: all, found: null };
}
