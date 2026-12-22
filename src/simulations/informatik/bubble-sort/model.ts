/**
 * Rechenlogik zu Bubble Sort, die über den Kern (`runSort`) hinausgeht:
 * selbst tauschen, Weg der Werte durch die Durchläufe, Treppe der Vergleiche
 * und typische Fehler im Programm.
 */
import { seededRandom } from '../../../sim-core';
import { CODE, inversions, makeInput, runSort, type InputKind } from '../../../sim-core/info';

export const MAX_OWN = 12;
/** Eigene Zahlen lesen: höchstens zwölf ganze Zahlen von 0 bis 99; alles andere fällt weg. */
export function parseOwn(raw: string): number[] {
  return (raw.match(/\d+/g) ?? [])
    .map(Number)
    .filter((x) => x <= 99)
    .slice(0, MAX_OWN);
}
const last = <T>(a: readonly T[]): T => a[a.length - 1]!;

/* ------------------------------------------------------------------ */
/* Selbst tauschen                                                      */
/* ------------------------------------------------------------------ */

/** Zug: tauschen oder stehen lassen. */
export type Move = 'T' | 'W';
export interface PlayState {
  f: number[];
  /** Herkunft der Werte (für sanftes Tauschen). */
  ids: number[];
  /** Durchlauf ab 0 und linker Platz des betrachteten Paars. */
  pass: number;
  j: number;
  cmp: number;
  swaps: number;
  /** Wurde im laufenden Durchlauf schon getauscht? */
  swapped: boolean;
  done: boolean;
  /** Fertig, weil ein Durchlauf ohne Tausch blieb. */
  early: boolean;
  /** Gültige Züge (falsche beenden das Lesen). */
  used: number;
}
export const makeCards = (n: number, seed: number): number[] => {
  // Zahlen mit Lücken, damit niemand den Platz am Wert ablesen kann
  const rand = seededRandom(seed * 131 + n);
  const order = makeInput('random', n, seed);
  let x = 0;
  const values = order.map(() => (x += 1 + Math.floor(rand() * 6)));
  return order.map((r) => values[r - 1]!);
};
/** Spielstand nach den Zügen; Bubble Sort mit vorzeitigem Abbruch. */
export function play(input: readonly number[], moves: string): PlayState {
  const n = input.length;
  const s: PlayState = { f: [...input], ids: input.map((_, i) => i), pass: 0, j: 0, cmp: 0, swaps: 0, swapped: false, done: n < 2, early: false, used: 0 };
  for (const m of moves) {
    if (s.done || m !== nextMove(s)) break;
    s.used++;
    s.cmp++;
    if (m === 'T') {
      const { j } = s;
      [s.f[j], s.f[j + 1]] = [s.f[j + 1]!, s.f[j]!];
      [s.ids[j], s.ids[j + 1]] = [s.ids[j + 1]!, s.ids[j]!];
      s.swaps++;
      s.swapped = true;
    }
    s.j++;
    if (s.j < n - 1 - s.pass) continue;
    // Ende des Durchlaufs
    s.early = !s.swapped && s.pass < n - 2;
    s.done = !s.swapped || s.pass >= n - 2;
    if (!s.done) [s.pass, s.j, s.swapped] = [s.pass + 1, 0, false];
  }
  return s;
}
export function nextMove(s: PlayState): Move | null {
  if (s.done) return null;
  return s.f[s.j]! > s.f[s.j + 1]! ? 'T' : 'W';
}

/* ------------------------------------------------------------------ */
/* Durchläufe                                                           */
/* ------------------------------------------------------------------ */

export interface PassTable {
  /** Zeile 0 = Eingabe, dann der Stand nach jedem Durchlauf: Werte und Herkunft. */
  rows: { f: number[]; ids: number[]; swaps: number }[];
  /** Zahl der Durchläufe mit vorzeitigem Abbruch. */
  needed: number;
}
export function passTable(input: readonly number[]): PassTable {
  const n = input.length;
  const f = input.map((v, id) => ({ v, id }));
  const row = (swaps: number) => ({ f: f.map((x) => x.v), ids: f.map((x) => x.id), swaps });
  const rows = [row(0)];
  for (let i = 0; i < n - 1; i++) {
    let swaps = 0;
    for (let j = 0; j < n - 1 - i; j++)
      if (f[j]!.v > f[j + 1]!.v) {
        [f[j], f[j + 1]] = [f[j + 1]!, f[j]!];
        swaps++;
      }
    rows.push(row(swaps));
  }
  const quiet = rows.findIndex((r, i) => i > 0 && r.swaps === 0);
  return { rows, needed: quiet < 0 ? n - 1 : quiet };
}
/** Plätze eines Werts (nach Herkunft) in allen Zeilen. */
export const pathOf = (t: PassTable, id: number): number[] => t.rows.map((r) => r.ids.indexOf(id));
/** Durchläufe mit Abbruch aus der Eingabe allein: weitester Weg nach vorn plus 1, höchstens n − 1. */
export function neededPasses(input: readonly number[]): number {
  const n = input.length;
  if (n < 2) return 0;
  const left = input.map((v, i) => input.slice(0, i).filter((x) => x > v).length);
  return Math.min(n - 1, Math.max(...left) + 1);
}

/* ------------------------------------------------------------------ */
/* Treppe der Vergleiche                                                */
/* ------------------------------------------------------------------ */

/** Ein Vergleich: getauscht, stehen gelassen oder durch den Abbruch gespart. */
export type Stair = 'swap' | 'keep' | 'saved';
export interface Stairs {
  rows: Stair[][];
  cmp: number;
  swaps: number;
  saved: number;
}
export function stairs(input: readonly number[], stop: boolean): Stairs {
  const f = [...input];
  const n = f.length;
  const out: Stairs = { rows: [], cmp: 0, swaps: 0, saved: 0 };
  let over = false;
  for (let i = 0; i < n - 1; i++) {
    const row: Stair[] = [];
    for (let j = 0; j < n - 1 - i; j++) {
      const swap = f[j]! > f[j + 1]!;
      if (over) out.saved++;
      else {
        out.cmp++;
        if (swap) {
          [f[j], f[j + 1]] = [f[j + 1]!, f[j]!];
          out.swaps++;
        }
      }
      row.push(over ? 'saved' : swap ? 'swap' : 'keep');
    }
    if (stop && !row.includes('swap')) over = true;
    out.rows.push(row);
  }
  return out;
}
/** Vergleiche beider Varianten und Vertauschungen für n = 2 … `max`. */
export function costLines(kind: InputKind, seed: number, max: number): { n: number; all: number; stop: number; swaps: number }[] {
  return Array.from({ length: max - 1 }, (_, i) => {
    const input = makeInput(kind, i + 2, seed);
    const a = runSort('bubble', input, { lite: true }).counters;
    const b = runSort('bubblestop', input, { lite: true }).counters;
    return { n: i + 2, all: a.comparisons ?? 0, stop: b.comparisons ?? 0, swaps: a.swaps ?? 0 };
  });
}
export { inversions };

/* ------------------------------------------------------------------ */
/* Typische Fehler                                                      */
/* ------------------------------------------------------------------ */

export const BUGS = ['tausch', 'grenze', 'kurz', 'zeichen', 'gleich', 'merker'] as const;
export type Bug = (typeof BUGS)[number];

/** Welche Zeile ist falsch, was steht dort, und mit welcher Liste sieht man es am besten? */
interface BugInfo {
  /** Zeile im fehlerhaften Programm (ab 1). */
  line: number;
  wrong: readonly string[];
  input: readonly number[];
}
const PLAIN = CODE.bubble;
const STOP = CODE.bubblestop;
const replace = (code: readonly string[], line: number, ...by: string[]): string[] => [...code.slice(0, line - 1), ...by, ...code.slice(line)];
const BUG: Record<Bug, BugInfo> = {
  tausch: { line: 6, wrong: replace(PLAIN, 6, '                f[j] = f[j + 1]', '                f[j + 1] = f[j]'), input: [4, 2, 5, 1] },
  grenze: { line: 4, wrong: replace(PLAIN, 4, '        for j in range(n - i):'), input: [3, 1, 2] },
  kurz: { line: 4, wrong: replace(PLAIN, 4, '        for j in range(n - 2 - i):'), input: [4, 3, 2, 1] },
  zeichen: { line: 5, wrong: replace(PLAIN, 5, '            if f[j] < f[j + 1]:'), input: [2, 4, 1, 3] },
  gleich: { line: 6, wrong: replace(STOP, 6, '            if f[j] >= f[j + 1]:'), input: [3, 1, 2, 2] },
  merker: { line: 3, wrong: [...STOP.slice(0, 2), '    swapped = False', STOP[2]!, ...STOP.slice(4)], input: [2, 1, 3, 4, 5] },
};
export const bugCode = (b: Bug): readonly string[] => BUG[b].wrong;
export const bugLine = (b: Bug): number => BUG[b].line;
export const bugInput = (b: Bug): readonly number[] => BUG[b].input;
/** Das richtige Programm dazu und seine Zeile. */
export const goodCode = (b: Bug): readonly string[] => (b === 'gleich' || b === 'merker' ? STOP : PLAIN);
export const goodLine = (b: Bug): number => (b === 'merker' ? 4 : BUG[b].line);

export interface BugRun {
  /** Liste am Ende; bei einem Abbruch mit Fehlermeldung der Stand bis dahin. */
  out: number[];
  ids: number[];
  cmp: number;
  swaps: number;
  /** Platz, auf den ungültig zugegriffen wurde. */
  crash: number | null;
}
/** Verhalten des fehlerhaften Programms; die Tests prüfen es im Interpreter nach. */
export function runBug(bug: Bug | null, stop: boolean, input: readonly number[]): BugRun {
  const f = [...input];
  const n = f.length;
  const r: BugRun = { out: f, ids: f.map((_, i) => i), cmp: 0, swaps: 0, crash: null };
  let swapped = false;
  for (let i = 0; i < n - 1; i++) {
    if (bug !== 'merker') swapped = false;
    const end = bug === 'grenze' ? n - i : bug === 'kurz' ? n - 2 - i : n - 1 - i;
    for (let j = 0; j < end; j++) {
      if (j + 1 >= n) return { ...r, crash: j + 1 };
      r.cmp++;
      const [x, y] = [f[j]!, f[j + 1]!];
      if (!(bug === 'zeichen' ? x < y : bug === 'gleich' ? x >= y : x > y)) continue;
      r.swaps++;
      swapped = true;
      f[j] = y;
      if (bug === 'tausch') r.ids[j] = r.ids[j + 1]!;
      else {
        f[j + 1] = x;
        [r.ids[j], r.ids[j + 1]] = [r.ids[j + 1]!, r.ids[j]!];
      }
    }
    if (stop && !swapped) break;
  }
  return r;
}
/** Fehlerhafte und richtige Fassung mit derselben Liste. */
export function bugPair(b: Bug): { input: readonly number[]; bad: BugRun; good: BugRun } {
  const input = bugInput(b);
  const stop = goodCode(b) === STOP;
  return { input, bad: runBug(b, stop, input), good: runBug(null, stop, input) };
}
export { last };
