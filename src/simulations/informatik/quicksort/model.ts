/**
 * Rechenlogik zu Quicksort, die über den Kern (`quickTrace`) hinausgeht: selbst
 * aufteilen, Baum der Aufrufe und typische Fehler im Programm.
 */
import { seededRandom } from '../../../sim-core';
import { makeInput, quickCode, quickTrace, tagLetter, type InputKind, type PivotRule } from '../../../sim-core/info';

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
/* Selbst aufteilen                                                     */
/* ------------------------------------------------------------------ */

export type Task = 'teil' | 'ganz';
/** `L`: kleiner als der Pivot, also nach vorn; `R`: nicht kleiner, bleibt. */
export type Side = 'L' | 'R';

/**
 * Karten mit Lücken zwischen den Zahlen. Bei `teil` landet der Pivot (letzte
 * Karte) nicht am Rand. Jede dritte Liste enthält einen Zwilling, bei `teil`
 * ist es ein Zwilling des Pivots.
 */
export function makeCards(n: number, seed: number, task: Task): number[] {
  const rand = seededRandom(seed * 191 + n);
  const order = makeInput('random', n, seed + 20);
  let x = 0;
  const values = order.map(() => (x += 1 + Math.floor(rand() * 6)));
  if (task === 'teil') {
    // Rang des Pivots ungefähr in der Mitte
    const rank = Math.ceil(n / 2) + (n > 5 ? (seed % 3) - 1 : 0);
    const at = order.indexOf(rank);
    [order[at], order[n - 1]] = [order[n - 1]!, rank];
    if (seed % 3 === 0) values[rank] = values[rank - 1]!;
  } else if (seed % 3 === 0) values[2] = values[1]!;
  return order.map((r) => values[r - 1]!);
}

export interface PlayState {
  /** Liste als Plätze in der Eingabe, jederzeit so, wie das Programm sie hätte. */
  f: number[];
  /** Teil in Arbeit; `null`, wenn alles fertig ist. */
  part: { lo: number; hi: number } | null;
  /** Karte, die gerade verglichen wird, und Grenze des Bereichs „kleiner“. */
  i: number;
  k: number;
  cmp: number;
  /** Endgültige Plätze. */
  fixed: number[];
  /** Zahl der abgeschlossenen Aufteilungen. */
  parts: number;
  /** Letzter Zug: Karte, Seite und der Pivot, falls er danach seinen Platz bekam. */
  last: { id: number; side: Side; placed: { id: number; at: number } | null } | null;
  /** Gültige Züge (falsche beenden das Lesen). */
  used: number;
}
export function rightSide(input: readonly number[], s: PlayState): Side | null {
  if (!s.part) return null;
  return input[s.f[s.i]!]! < input[s.f[s.part.hi]!]! ? 'L' : 'R';
}

/** Züge sind `L` oder `R`, einer je Vergleich mit dem Pivot; das Tauschen und Ablegen geschieht von selbst. */
export function play(input: readonly number[], task: Task, moves: string): PlayState {
  const s: PlayState = { f: input.map((_, i) => i), part: null, i: 0, k: 0, cmp: 0, fixed: [], parts: 0, last: null, used: 0 };
  const swap = (a: number, b: number) => ([s.f[a], s.f[b]] = [s.f[b]!, s.f[a]!]);
  const todo = [{ lo: 0, hi: input.length - 1 }];
  const open = () => {
    s.part = null;
    while (todo.length) {
      const t = todo.pop()!;
      if (t.lo === t.hi) s.fixed.push(t.lo);
      if (t.lo >= t.hi) continue;
      [s.part, s.i, s.k] = [t, t.lo, t.lo];
      return;
    }
  };
  open();
  for (const x of moves) {
    const side = rightSide(input, s);
    if (side === null || x !== side) break;
    const { lo, hi } = s.part!;
    s.last = { id: s.f[s.i]!, side, placed: null };
    s.cmp++;
    s.used++;
    if (side === 'L') swap(s.i, s.k++);
    if (++s.i < hi) continue;
    swap(s.k, hi);
    s.last.placed = { id: s.f[s.k]!, at: s.k };
    s.fixed.push(s.k);
    s.parts++;
    if (task === 'ganz') todo.push({ lo: s.k + 1, hi }, { lo, hi: s.k - 1 });
    open();
  }
  return s;
}

/* ------------------------------------------------------------------ */
/* Baum der Aufrufe                                                     */
/* ------------------------------------------------------------------ */

/** Aufruf mit mindestens einem Wert; leere Aufrufe (lo > hi) enden sofort und fehlen hier. */
export interface Call {
  /** Nummer in der Reihenfolge des Beginns, ab 1. */
  no: number;
  lo: number;
  hi: number;
  depth: number;
  /** Nummer des aufrufenden Aufrufs, 0 = keiner. */
  parent: number;
  /** Nummer des linken und des rechten Aufrufs, 0 = leerer Teil. */
  left: number;
  right: number;
  /** Endgültiger Platz des Pivots und sein Wert. */
  at: number;
  pivot: number;
  /** Werte beim Aufruf und nach dem Aufteilen. */
  before: number[];
  after: number[];
  /** Vergleiche beim Aufteilen, mit denen für die Pivot-Wahl. */
  cmp: number;
}
export function callTree(values: readonly number[], rule: PivotRule = 'letztes'): Call[] {
  const t = quickTrace(values, rule);
  const last = t.steps[t.steps.length - 1]!;
  return last.nodes.map((n): Call => {
    // Der Schritt davor zeigt die Liste, wie dieser Aufruf sie vorfindet
    const first = t.steps.findIndex((s) => s.seg === n.id);
    const at = n.pivot ?? n.lo;
    const kid = (lo: number) => (last.nodes.find((x) => x.parent === n.id && x.lo === lo)?.id ?? -1) + 1;
    const cmpAt = (i: number) => t.steps[i]!.cmp;
    let end = first;
    while (t.steps[end + 1]?.seg === n.id) end++;
    return {
      no: n.id + 1,
      lo: n.lo,
      hi: n.hi,
      depth: n.depth,
      parent: n.parent + 1,
      left: at > n.lo ? kid(n.lo) : 0,
      right: at < n.hi ? kid(at + 1) : 0,
      at,
      pivot: n.items[at - n.lo]!.v,
      before: t.steps[first - 1]!.f.slice(n.lo, n.hi + 1).map((x) => x.v),
      after: n.items.map((x) => x!.v),
      cmp: cmpAt(end) - cmpAt(first - 1),
    };
  });
}
/** Aufrufe, die auf den Aufruf `no` warten, von außen nach innen. */
export function waiting(calls: readonly Call[], no: number): number[] {
  const out: number[] = [];
  for (let p = calls[no - 1]?.parent ?? 0; p; p = calls[p - 1]!.parent) out.unshift(p);
  return out;
}
export interface Level {
  parts: number;
  cmp: number;
}
export function levelsOf(calls: readonly Call[]): Level[] {
  const out: Level[] = [];
  for (const c of calls) {
    const l = (out[c.depth] ??= { parts: 0, cmp: 0 });
    l.parts++;
    l.cmp += c.cmp;
  }
  return out;
}

/* ------------------------------------------------------------------ */
/* Pivot-Wahl                                                           */
/* ------------------------------------------------------------------ */

/** Größen zur Wahl; bei 2ᵏ − 1 Werten kann der Baum ganz ausgeglichen sein. */
export const SHAPE_SIZES = [15, 31, 63, 127] as const;
/** Eingabe für die Form des Baums; „viele gleiche Werte“ sind hier nur zwei verschiedene. */
export function shapeInput(kind: InputKind, n: number, seed = 1): number[] {
  const list = makeInput(kind, n, seed, n);
  return kind === 'duplicates' ? list.map((x) => 1 + (x % 2)) : list;
}

/* ------------------------------------------------------------------ */
/* Typische Fehler                                                      */
/* ------------------------------------------------------------------ */

export type Bug = 'pivot' | 'grenze' | 'endlos' | 'haelfte' | 'zeichen' | 'anfang';
export const BUGS: readonly Bug[] = ['haelfte', 'endlos', 'pivot', 'grenze', 'anfang', 'zeichen'];
/** Richtiges Programm mit dem letzten Wert als Pivot. */
export const GOOD: readonly string[] = quickCode('letztes');
/** Erste Zeile von `partition`. */
export const SPLIT = GOOD.indexOf('def partition(f, lo, hi):') + 1;

/** Geänderte Zeile (ab 1) und neue Fassung; `null` = die Zeile fehlt. */
const CHANGE: Record<Bug, readonly [number, string | null]> = {
  haelfte: [6, null],
  endlos: [5, '    quicksort(f, lo, p)'],
  pivot: [SPLIT + 7, null],
  grenze: [SPLIT + 6, null],
  anfang: [SPLIT + 1, '    pivot = f[lo]'],
  zeichen: [SPLIT + 4, '        if f[i] > pivot:'],
};
const slice = (b: Bug, from: number, to: number): string[] => GOOD.slice(from - 1, to).flatMap((ln, i) => (from + i === CHANGE[b][0] ? (CHANGE[b][1] ?? []) : ln));
/** Ganzes fehlerhaftes Programm. */
export const bugCode = (b: Bug): string[] => slice(b, 1, GOOD.length);
/** Steckt der Fehler in `partition`? */
export const inSplit = (b: Bug): boolean => CHANGE[b][0] >= SPLIT;
/** Die Funktion, in der der Fehler steckt. */
export const bugView = (b: Bug): string[] => (inSplit(b) ? slice(b, SPLIT, GOOD.length) : slice(b, 1, SPLIT - 2));
export const missing = (b: Bug): boolean => CHANGE[b][1] === null;
/** Hervorgehobene Zeile im Ausschnitt (ab 1); fehlt etwas, ist es die Zeile davor. */
export const bugLine = (b: Bug): number => CHANGE[b][0] - (inSplit(b) ? SPLIT - 1 : 0) - (missing(b) ? 1 : 0);
export const goodLine = (b: Bug): string => GOOD[CHANGE[b][0] - 1]!;

const INPUT: Record<Bug, readonly number[]> = { haelfte: [4, 3, 1, 2], endlos: [1, 2, 3], pivot: [3, 1, 2], grenze: [2, 1, 3], anfang: [2, 1, 3], zeichen: [2, 1, 3] };
export const bugInput = (b: Bug): readonly number[] => INPUT[b];

export interface BugRun {
  out: number[];
  ids: number[];
  cmp: number;
  /** `endless`: Die Aufrufe hören nie auf. */
  end: 'ok' | 'endless';
}
/** Führt Quicksort mit eingebautem Fehler aus; ohne Fehler ist es das richtige Verfahren. */
export function runBug(bug: Bug | null, input: readonly number[]): BugRun {
  const f = input.map((v, id) => ({ v, id }));
  let cmp = 0;
  const swap = (a: number, b: number) => ([f[a], f[b]] = [f[b]!, f[a]!]);
  const partition = (lo: number, hi: number): number => {
    const pivot = f[bug === 'anfang' ? lo : hi]!.v;
    let k = lo;
    for (let i = lo; i < hi; i++) {
      cmp++;
      if (bug === 'zeichen' ? f[i]!.v > pivot : f[i]!.v < pivot) {
        swap(i, k);
        if (bug !== 'grenze') k++;
      }
    }
    if (bug !== 'pivot') swap(k, hi);
    return k;
  };
  const sort = (lo: number, hi: number, deep: number): boolean => {
    if (lo >= hi) return true;
    // Tiefer als die Liste lang ist, geht es nur bei einem Aufruf ohne Ende
    if (deep > 2 * input.length) return false;
    const p = partition(lo, hi);
    if (!sort(lo, bug === 'endlos' ? p : p - 1, deep + 1)) return false;
    return bug === 'haelfte' || sort(p + 1, hi, deep + 1);
  };
  const ok = sort(0, input.length - 1, 0);
  return { out: f.map((x) => x.v), ids: f.map((x) => x.id), cmp, end: ok ? 'ok' : 'endless' };
}
const PAIRS = new Map<Bug, { input: readonly number[]; bad: BugRun; good: BugRun }>();
/** Fehlerhafter und richtiger Lauf mit der gezeigten Eingabe. */
export function bugPair(b: Bug): { input: readonly number[]; bad: BugRun; good: BugRun } {
  const old = PAIRS.get(b);
  if (old) return old;
  const pair = { input: INPUT[b], bad: runBug(b, INPUT[b]), good: runBug(null, INPUT[b]) };
  PAIRS.set(b, pair);
  return pair;
}
