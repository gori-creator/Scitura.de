/**
 * Rechenlogik zu Selection Sort, die über den Kern (`runSort`) hinausgeht:
 * Minimum selbst suchen, Feld der Vergleiche, Stabilität (Tauschen oder
 * Schieben) und typische Fehler im Programm.
 */
import { seededRandom } from '../../../sim-core';
import { CODE, inversions, makeInput, pairs, runSort, tagLetter, type InputKind } from '../../../sim-core/info';

export const MAX_OWN = 12;
/** Eigene Zahlen lesen: höchstens `max` ganze Zahlen von 0 bis 99; alles andere fällt weg. */
export function parseOwn(raw: string, max = MAX_OWN): number[] {
  return (raw.match(/\d+/g) ?? [])
    .map(Number)
    .filter((x) => x <= 99)
    .slice(0, max);
}

/* ------------------------------------------------------------------ */
/* Minimum selbst suchen                                                */
/* ------------------------------------------------------------------ */

/** Zug: neues Minimum, Minimum bleibt; am Ende des Durchlaufs tauschen oder nicht. */
export type Move = 'N' | 'B' | 'T' | 'W';
export interface PlayState {
  f: number[];
  i: number;
  /** Platz, der gerade mit dem Minimum verglichen wird; n = Suche beendet. */
  j: number;
  m: number;
  cmp: number;
  swaps: number;
  phase: 'search' | 'swap';
  done: boolean;
  /** Gültige Züge (falsche beenden das Lesen). */
  used: number;
}
export const makeCards = (n: number, seed: number): number[] => {
  // Zahlen mit Lücken, damit niemand den Platz am Wert ablesen kann
  const rand = seededRandom(seed * 149 + n);
  const order = makeInput('random', n, seed + 40);
  let x = 0;
  const values = order.map(() => (x += 1 + Math.floor(rand() * 6)));
  return order.map((r) => values[r - 1]!);
};
export function nextMove(s: PlayState): Move | null {
  if (s.done) return null;
  if (s.phase === 'swap') return s.m !== s.i ? 'T' : 'W';
  return s.f[s.j]! < s.f[s.m]! ? 'N' : 'B';
}
export function play(input: readonly number[], moves: string): PlayState {
  const n = input.length;
  const s: PlayState = { f: [...input], i: 0, j: 1, m: 0, cmp: 0, swaps: 0, phase: 'search', done: n < 2, used: 0 };
  for (const x of moves) {
    if (s.done || x !== nextMove(s)) break;
    s.used++;
    if (s.phase === 'search') {
      s.cmp++;
      if (x === 'N') s.m = s.j;
      s.j++;
      if (s.j >= n) s.phase = 'swap';
      continue;
    }
    if (x === 'T') {
      [s.f[s.i], s.f[s.m]] = [s.f[s.m]!, s.f[s.i]!];
      s.swaps++;
    }
    s.i++;
    s.done = s.i >= n - 1;
    [s.j, s.m, s.phase] = [s.i + 1, s.i, 'search'];
  }
  return s;
}

/* ------------------------------------------------------------------ */
/* Vergleiche und Tausche                                               */
/* ------------------------------------------------------------------ */

export interface Field {
  /** Je Durchlauf: Vergleiche (neues Minimum oder nicht) und ob am Ende getauscht wird. */
  rows: { cells: ('min' | 'keep')[]; swap: boolean }[];
  cmp: number;
  swaps: number;
  /** So oft würde Bubble Sort tauschen (Zahl der Fehlstände). */
  bubble: number;
}
export function field(input: readonly number[]): Field {
  const f = [...input];
  const out: Field = { rows: [], cmp: 0, swaps: 0, bubble: inversions(input) };
  for (let i = 0; i < f.length - 1; i++) {
    let m = i;
    const cells: ('min' | 'keep')[] = [];
    for (let j = i + 1; j < f.length; j++) {
      const less = f[j]! < f[m]!;
      if (less) m = j;
      cells.push(less ? 'min' : 'keep');
      out.cmp++;
    }
    if (m !== i) {
      [f[i], f[m]] = [f[m]!, f[i]!];
      out.swaps++;
    }
    out.rows.push({ cells, swap: m !== i });
  }
  return out;
}
/** Vergleiche, Tausche und Tausche von Bubble Sort für n = 2 … `max`. */
export function costLines(kind: InputKind, seed: number, max: number): { n: number; cmp: number; swaps: number; bubble: number }[] {
  return Array.from({ length: max - 1 }, (_, k) => {
    const input = makeInput(kind, k + 2, seed);
    return { n: k + 2, cmp: pairs(k + 2), swaps: runSort('selection', input, { lite: true }).counters.swaps ?? 0, bubble: inversions(input) };
  });
}

/* ------------------------------------------------------------------ */
/* Stabilität                                                           */
/* ------------------------------------------------------------------ */

export interface StabTable {
  /** Zeile 0 = Eingabe, dann der Stand nach jedem Durchlauf. */
  rows: { f: number[]; ids: number[] }[];
  /** Bewegungen: Vertauschungen bzw. verschobene Werte. */
  moves: number;
  /** Behalten alle gleichen Werte ihre Reihenfolge? */
  stable: boolean;
  twins: boolean;
}
/** Buchstabe eines Werts unter seinesgleichen: der erste heißt a, der zweite b … */
export const twinLetter = (input: readonly number[], id: number): string => tagLetter(input.slice(0, id).filter((x) => x === input[id]).length);
/** Selection Sort mit Tauschen oder mit Einschieben (alle dazwischen rücken einen Platz nach rechts). */
export function stabTable(input: readonly number[], shift: boolean): StabTable {
  const f = input.map((v, id) => ({ v, id }));
  const n = f.length;
  const row = () => ({ f: f.map((x) => x.v), ids: f.map((x) => x.id) });
  const rows = [row()];
  let moves = 0;
  for (let i = 0; i < n - 1; i++) {
    let m = i;
    for (let j = i + 1; j < n; j++) if (f[j]!.v < f[m]!.v) m = j;
    if (m !== i) {
      if (shift) {
        f.splice(i, 0, ...f.splice(m, 1));
        moves += m - i;
      } else {
        [f[i], f[m]] = [f[m]!, f[i]!];
        moves++;
      }
    }
    rows.push(row());
  }
  return { rows, moves, stable: f.every((x, k) => !k || f[k - 1]!.v < x.v || f[k - 1]!.id < x.id), twins: new Set(input).size < n };
}

/* ------------------------------------------------------------------ */
/* Typische Fehler                                                      */
/* ------------------------------------------------------------------ */

export const BUGS = ['null', 'start', 'kurz', 'zeichen', 'gleich', 'ebene'] as const;
export type Bug = (typeof BUGS)[number];

interface BugInfo {
  /** Zeile im fehlerhaften Programm (ab 1). */
  line: number;
  wrong: readonly string[];
  input: readonly number[];
}
export const GOOD = CODE.selection;
const replace = (line: number, ...by: string[]): string[] => [...GOOD.slice(0, line - 1), ...by, ...GOOD.slice(line - 1 + by.length)];
const BUG: Record<Bug, BugInfo> = {
  null: { line: 4, wrong: replace(4, '        m = 0'), input: [4, 1, 3, 2] },
  start: { line: 5, wrong: replace(5, '        for j in range(i, n):'), input: [3, 1, 2] },
  kurz: { line: 5, wrong: replace(5, '        for j in range(i + 1, n - 1):'), input: [4, 2, 3, 1] },
  zeichen: { line: 6, wrong: replace(6, '            if f[j] > f[m]:'), input: [2, 4, 1, 3] },
  gleich: { line: 6, wrong: replace(6, '            if f[j] <= f[m]:'), input: [1, 2, 2, 3] },
  ebene: { line: 8, wrong: replace(8, '            if m != i:', '                f[i], f[m] = f[m], f[i]'), input: [3, 1, 2] },
};
export const bugCode = (b: Bug): readonly string[] => BUG[b].wrong;
export const bugLine = (b: Bug): number => BUG[b].line;
export const bugInput = (b: Bug): readonly number[] => BUG[b].input;

export interface BugRun {
  out: number[];
  ids: number[];
  cmp: number;
  swaps: number;
}
/** Verhalten des fehlerhaften Programms; die Tests prüfen es im Interpreter nach. */
export function runBug(bug: Bug | null, input: readonly number[]): BugRun {
  const f = [...input];
  const n = f.length;
  const r: BugRun = { out: f, ids: f.map((_, k) => k), cmp: 0, swaps: 0 };
  for (let i = 0; i < n - 1; i++) {
    let m = bug === 'null' ? 0 : i;
    const swap = () => {
      if (m === i) return;
      [f[i], f[m]] = [f[m]!, f[i]!];
      [r.ids[i], r.ids[m]] = [r.ids[m]!, r.ids[i]!];
      r.swaps++;
    };
    for (let j = bug === 'start' ? i : i + 1; j < (bug === 'kurz' ? n - 1 : n); j++) {
      r.cmp++;
      const [x, y] = [f[j]!, f[m]!];
      if (bug === 'zeichen' ? x > y : bug === 'gleich' ? x <= y : x < y) m = j;
      if (bug === 'ebene') swap();
    }
    if (bug !== 'ebene') swap();
  }
  return r;
}
export function bugPair(b: Bug): { input: readonly number[]; bad: BugRun; good: BugRun } {
  const input = bugInput(b);
  return { input, bad: runBug(b, input), good: runBug(null, input) };
}
