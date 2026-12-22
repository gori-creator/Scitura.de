/**
 * Rechenlogik zu Insertion Sort, die über den Kern (`runSort`) hinausgeht:
 * Karten selbst einsortieren, Listen mit einstellbarer Unordnung, Feld der
 * Vergleiche und typische Fehler im Programm.
 */
import { seededRandom } from '../../../sim-core';
import { CODE, inversions, makeInput, pairs, tagLetter } from '../../../sim-core/info';

export const MAX_OWN = 12;
/** Eigene Zahlen lesen: höchstens `max` ganze Zahlen von 0 bis 99; alles andere fällt weg. */
export function parseOwn(raw: string, max = MAX_OWN): number[] {
  return (raw.match(/\d+/g) ?? [])
    .map(Number)
    .filter((x) => x <= 99)
    .slice(0, max);
}
/** Buchstabe eines Werts unter seinesgleichen: der erste heißt a, der zweite b … */
export const twinLetter = (input: readonly number[], id: number): string => tagLetter(input.slice(0, id).filter((x) => x === input[id]).length);
/** Beschriftung einer Karte; gleiche Werte bekommen einen Buchstaben. */
export const cardLabel = (input: readonly number[], id: number): string => `${input[id]!}${input.indexOf(input[id]!) !== input.lastIndexOf(input[id]!) ? twinLetter(input, id) : ''}`;

/* ------------------------------------------------------------------ */
/* Karten selbst einsortieren                                           */
/* ------------------------------------------------------------------ */

export interface PlayState {
  /** Sortierte Hand als Plätze in der Eingabe. */
  hand: number[];
  /** Karte, die gerade einsortiert wird (Platz in der Eingabe). */
  next: number;
  cmp: number;
  shifts: number;
  /** Letztes Einsortieren: Wert, Vergleiche und Verschiebungen des Programms. */
  last: { id: number; cmp: number; shifts: number } | null;
  done: boolean;
  /** Gültige Züge (falsche beenden das Lesen). */
  used: number;
}
/** Karten mit Lücken zwischen den Zahlen; jede dritte Liste enthält einen Zwilling. */
export function makeCards(n: number, seed: number): number[] {
  const rand = seededRandom(seed * 173 + n);
  const order = makeInput('random', n, seed + 60);
  let x = 0;
  const values = order.map(() => (x += 1 + Math.floor(rand() * 6)));
  if (seed % 3 === 0 && n > 3) values[2] = values[1]!;
  return order.map((r) => values[r - 1]!);
}
/** Richtige Lücke für die nächste Karte: hinter allen kleineren und gleichen. */
export function rightGap(input: readonly number[], s: PlayState): number | null {
  return s.done ? null : s.hand.filter((id) => input[id]! <= input[s.next]!).length;
}
/** Züge sind Nummern der Lücken (0 = ganz links), eine Ziffer je Karte. */
export function play(input: readonly number[], moves: string): PlayState {
  const s: PlayState = { hand: input.length ? [0] : [], next: 1, cmp: 0, shifts: 0, last: null, done: input.length < 2, used: 0 };
  for (const x of moves) {
    const gap = rightGap(input, s);
    if (gap === null || x !== String(gap)) break;
    const shifts = s.hand.length - gap;
    const cmp = shifts + (gap > 0 ? 1 : 0);
    s.hand.splice(gap, 0, s.next);
    s.last = { id: s.next, cmp, shifts };
    s.cmp += cmp;
    s.shifts += shifts;
    s.used++;
    s.next++;
    s.done = s.next >= input.length;
  }
  return s;
}
/** Warum eine Lücke falsch ist: zu weit links, zu weit rechts oder vor dem Zwilling. */
export function gapFault(input: readonly number[], s: PlayState, gap: number): { kind: 'left' | 'right' | 'twin'; other: number } | null {
  const right = rightGap(input, s);
  if (right === null || gap === right) return null;
  if (gap > right) return { kind: 'right', other: s.hand[gap - 1]! };
  const other = s.hand[gap]!;
  return { kind: input[other] === input[s.next] ? 'twin' : 'left', other };
}

/* ------------------------------------------------------------------ */
/* Fast sortierte Daten                                                 */
/* ------------------------------------------------------------------ */

/** Umordnung von 1 … n mit genau `inv` Fehlständen, zufällig verteilt. */
export function withDisorder(n: number, inv: number, seed: number): number[] {
  const rand = seededRandom(seed * 7577 + n * 31 + 5);
  const goal = Math.max(0, Math.min(pairs(n), Math.round(inv)));
  // Anteile c[v] zwischen 0 und v: Wert v + 1 steht vor c[v] kleineren
  const c = Array.from({ length: n }, () => 0);
  for (let k = 0; k < goal;) {
    const v = 1 + Math.floor(rand() * (n - 1));
    if (c[v]! < v) {
      c[v] = c[v]! + 1;
      k++;
    }
  }
  const out: number[] = [];
  c.forEach((k, v) => out.splice(out.length - k, 0, v + 1));
  return out;
}
/** Zahl der Fehlstände zu einer Unordnung in Prozent. */
export const disorderInv = (n: number, percent: number): number => Math.round((pairs(n) * percent) / 100);

export type Cell = 'shift' | 'stop';
export interface Field {
  /** Je eingefügtem Wert: Vergleiche mit Verschiebung, am Ende eventuell ein Vergleich ohne. */
  rows: Cell[][];
  cmp: number;
  shifts: number;
}
export function field(input: readonly number[]): Field {
  const f = [...input];
  const out: Field = { rows: [], cmp: 0, shifts: 0 };
  for (let i = 1; i < f.length; i++) {
    const x = f[i]!;
    const cells: Cell[] = [];
    let j = i - 1;
    for (; j >= 0; j--) {
      const bigger = f[j]! > x;
      cells.push(bigger ? 'shift' : 'stop');
      if (!bigger) break;
      f[j + 1] = f[j]!;
    }
    f[j + 1] = x;
    out.rows.push(cells);
    out.cmp += cells.length;
    out.shifts += cells.filter((c) => c === 'shift').length;
  }
  return out;
}
/** Vergleiche in Abhängigkeit von der Unordnung (0 bis 100 % in Schritten von 5). */
export function disorderLine(n: number, seed: number): { inv: number; cmp: number }[] {
  return Array.from({ length: 21 }, (_, k) => {
    const inv = disorderInv(n, k * 5);
    const input = withDisorder(n, inv, seed);
    return { inv: inversions(input), cmp: field(input).cmp };
  });
}

/* ------------------------------------------------------------------ */
/* Typische Fehler                                                      */
/* ------------------------------------------------------------------ */

export const BUGS = ['grenze', 'null', 'merker', 'endlos', 'gleich', 'zeichen'] as const;
export type Bug = (typeof BUGS)[number];

interface BugInfo {
  /** Zeile im fehlerhaften Programm (ab 1). */
  line: number;
  wrong: readonly string[];
  input: readonly number[];
}
export const GOOD = CODE.insertion;
const replace = (line: number, by: string): string[] => GOOD.map((x, i) => (i === line - 1 ? by : x));
const BUG: Record<Bug, BugInfo> = {
  grenze: { line: 5, wrong: replace(5, '        while f[j] > x:'), input: [3, 1, 2] },
  null: { line: 5, wrong: replace(5, '        while j > 0 and f[j] > x:'), input: [4, 3, 1, 2] },
  merker: { line: 8, wrong: replace(8, '        f[j + 1] = f[i]'), input: [1, 3, 2] },
  // Die Zeile j = j - 1 fehlt; markiert wird die Schleife, die nun nicht endet
  endlos: { line: 5, wrong: GOOD.filter((_, i) => i !== 6), input: [2, 1, 3] },
  gleich: { line: 5, wrong: replace(5, '        while j >= 0 and f[j] >= x:'), input: [2, 1, 2] },
  zeichen: { line: 5, wrong: replace(5, '        while j >= 0 and f[j] < x:'), input: [2, 4, 1, 3] },
};
export const bugCode = (b: Bug): readonly string[] => BUG[b].wrong;
export const bugLine = (b: Bug): number => BUG[b].line;
export const bugInput = (b: Bug): readonly number[] => BUG[b].input;
/** Zeile des richtigen Programms, die fehlt oder falsch ist. */
export const goodLine = (b: Bug): string => GOOD[b === 'endlos' ? 6 : BUG[b].line - 1]!;

export interface BugRun {
  /** Liste am Ende, beim Abbruch der letzte Stand. */
  out: number[];
  ids: number[];
  cmp: number;
  shifts: number;
  end: 'ok' | 'error' | 'endless';
}
/** Verhalten des fehlerhaften Programms; die Tests prüfen es im Interpreter nach. */
export function runBug(bug: Bug | null, input: readonly number[]): BugRun {
  const f = [...input];
  const n = f.length;
  const r: BugRun = { out: f, ids: f.map((_, k) => k), cmp: 0, shifts: 0, end: 'ok' };
  // Negative Plätze zählen wie in Python von hinten: f[-1] ist der letzte Wert
  const at = (k: number) => (k < 0 ? k + n : k);
  for (let i = 1; i < n; i++) {
    const [x, id] = [f[i]!, r.ids[i]!];
    let j = i - 1;
    for (;;) {
      if (bug === 'null' ? j <= 0 : bug !== 'grenze' && j < 0) break;
      if (j < -n) return { ...r, end: 'error' };
      r.cmp++;
      const y = f[at(j)]!;
      if (!(bug === 'gleich' ? y >= x : bug === 'zeichen' ? y < x : y > x)) break;
      f[at(j + 1)] = y;
      r.ids[at(j + 1)] = r.ids[at(j)]!;
      r.shifts++;
      if (bug === 'endlos') return { ...r, end: 'endless' };
      j--;
    }
    if (bug === 'merker') [f[j + 1], r.ids[j + 1]] = [f[i]!, r.ids[i]!];
    else [f[at(j + 1)], r.ids[at(j + 1)]] = [x, id];
  }
  return r;
}
export function bugPair(b: Bug): { input: readonly number[]; bad: BugRun; good: BugRun } {
  const input = bugInput(b);
  return { input, bad: runBug(b, input), good: runBug(null, input) };
}
