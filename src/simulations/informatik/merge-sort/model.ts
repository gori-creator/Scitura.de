/**
 * Rechenlogik zu Merge Sort, die über den Kern (`mergeTrace`) hinausgeht:
 * selbst mischen, Baum der Aufrufe, Feld der Vergleiche je Ebene und typische
 * Fehler im Programm.
 */
import { seededRandom } from '../../../sim-core';
import { makeInput, MERGE_CODE, MERGE_SORT_CODE, mergeTrace, tagLetter } from '../../../sim-core/info';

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
/* Selbst mischen                                                       */
/* ------------------------------------------------------------------ */

export type Task = 'stapel' | 'ganz';
export type Side = 'L' | 'R';
/** Ein Mischen: `f[lo] … f[mid]` mit `f[mid + 1] … f[hi]`. */
export interface Job {
  lo: number;
  mid: number;
  hi: number;
}
/** Alle Mischvorgänge in der Reihenfolge des Programms. */
export function jobsOf(n: number): Job[] {
  const out: Job[] = [];
  const sort = (lo: number, hi: number): void => {
    if (lo >= hi) return;
    const mid = Math.floor((lo + hi) / 2);
    sort(lo, mid);
    sort(mid + 1, hi);
    out.push({ lo, mid, hi });
  };
  sort(0, n - 1);
  return out;
}

/** Karten mit Lücken zwischen den Zahlen; jede dritte Liste enthält einen Zwilling. Bei `stapel` sind beide Hälften sortiert. */
export function makeCards(n: number, seed: number, task: Task): number[] {
  const rand = seededRandom(seed * 173 + n);
  const order = makeInput('random', n, seed + 60);
  let x = 0;
  const values = order.map(() => (x += 1 + Math.floor(rand() * 6)));
  const twins = seed % 3 === 0;
  if (twins) values[2] = values[1]!;
  const cards = order.map((r) => values[r - 1]!);
  if (task === 'ganz') return cards;
  const half = Math.ceil(n / 2);
  const [a, b] = [cards.slice(0, half), cards.slice(half)];
  // Zwillinge auf beide Stapel verteilen, sonst käme es nie zum Vergleich gleicher Karten
  const t = values[1]!;
  if (twins && !(a.includes(t) && b.includes(t))) {
    const [full, other] = a.includes(t) ? [a, b] : [b, a];
    [full[full.indexOf(t)], other[0]] = [other[0]!, t];
  }
  const up = (p: number, q: number) => p - q;
  return [...a.sort(up), ...b.sort(up)];
}

export interface PlayState {
  /** Liste als Plätze in der Eingabe; das laufende Mischen steckt noch nicht darin. */
  f: number[];
  jobs: readonly Job[];
  /** Nummer des laufenden Mischens. */
  at: number;
  /** Vordere Karten der beiden Teile. */
  i: number;
  k: number;
  /** Neue Liste des laufenden Mischens. */
  c: number[];
  cmp: number;
  /** Letzter Zug: gelegte Karte und, wenn ein Teil leer wurde, wie viele danach ohne Vergleich kamen. */
  last: { id: number; rest: number; size: number } | null;
  done: boolean;
  /** Gültige Züge (falsche beenden das Lesen). */
  used: number;
}
/** Richtige Seite beim nächsten Zug: die kleinere Karte, bei Gleichstand die linke. */
export const rightSide = (input: readonly number[], s: PlayState): Side | null => (s.done ? null : input[s.f[s.i]!]! <= input[s.f[s.k]!]! ? 'L' : 'R');

/** Züge sind `L` oder `R`, einer je Vergleich; der Rest eines Teils kommt von selbst dazu. */
export function play(input: readonly number[], task: Task, moves: string): PlayState {
  const all = jobsOf(input.length);
  const jobs = task === 'ganz' ? all : all.slice(-1);
  const s: PlayState = { f: input.map((_, i) => i), jobs, at: 0, i: 0, k: 0, c: [], cmp: 0, last: null, done: !jobs.length, used: 0 };
  const open = () => {
    const j = jobs[s.at];
    if (j) [s.i, s.k, s.c] = [j.lo, j.mid + 1, []];
  };
  open();
  for (const x of moves) {
    const side = rightSide(input, s);
    if (side === null || x !== side) break;
    const { lo, mid, hi } = jobs[s.at]!;
    const id = s.f[side === 'L' ? s.i++ : s.k++]!;
    s.c.push(id);
    s.cmp++;
    s.used++;
    s.last = { id, rest: 0, size: hi - lo + 1 };
    if (s.i <= mid && s.k <= hi) continue;
    // Ein Teil ist leer: Der andere wandert ohne Vergleich hinterher
    const rest = [...s.f.slice(s.i, mid + 1), ...s.f.slice(s.k, hi + 1)];
    s.last.rest = rest.length;
    s.f.splice(lo, hi - lo + 1, ...s.c, ...rest);
    s.at++;
    if (s.at >= jobs.length) s.done = true;
    open();
  }
  return s;
}

/* ------------------------------------------------------------------ */
/* Baum der Aufrufe                                                     */
/* ------------------------------------------------------------------ */

export interface Call {
  /** Nummer in der Reihenfolge des Beginns, ab 1. */
  no: number;
  lo: number;
  hi: number;
  mid: number;
  depth: number;
  /** Nummer des aufrufenden Aufrufs, 0 = keiner. */
  parent: number;
  /** Nummern der beiden Aufrufe darin; leer bei einem einzelnen Wert. */
  kids: number[];
  before: number[];
  after: number[];
  /** Vergleiche beim Mischen in diesem Aufruf. */
  cmp: number;
}
export function callTree(values: readonly number[]): Call[] {
  const t = mergeTrace(values);
  const last = t.steps[t.steps.length - 1]!;
  const calls = last.nodes.map((n): Call => ({
    no: n.id + 1,
    lo: n.lo,
    hi: n.hi,
    mid: Math.floor((n.lo + n.hi) / 2),
    depth: n.depth,
    parent: n.parent + 1,
    kids: last.nodes.filter((x) => x.parent === n.id).map((x) => x.id + 1),
    // Vor dem eigenen Mischen ändert niemand diesen Bereich
    before: values.slice(n.lo, n.hi + 1),
    after: n.items.map((x) => x!.v),
    cmp: t.steps.filter((s) => s.kind === 'take' && s.seg === n.id).length,
  }));
  return calls;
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
/* Feld der Vergleiche je Ebene                                         */
/* ------------------------------------------------------------------ */

/** Platz nach einem Vergleich gefüllt, ohne Vergleich gefüllt oder auf dieser Ebene nichts zu mischen. */
export type Cell = 'cmp' | 'rest' | 'none';
export interface Field {
  /** Zeile je Ebene mit Mischvorgängen, oben die ganze Liste. */
  rows: Cell[][];
  cmp: number;
}
export function field(values: readonly number[]): Field {
  const t = mergeTrace(values);
  const rows: Cell[][] = Array.from({ length: Math.max(0, t.depth - 1) }, () => values.map(() => 'none' as const));
  for (const s of t.steps) {
    if (s.kind !== 'take' && s.kind !== 'rest') continue;
    const n = s.nodes.find((x) => x.id === s.seg)!;
    rows[n.depth]![n.lo + s.merge!.c.length - 1] = s.kind === 'take' ? 'cmp' : 'rest';
  }
  return { rows, cmp: t.cmp };
}

/* ------------------------------------------------------------------ */
/* Typische Fehler                                                      */
/* ------------------------------------------------------------------ */

export type Bug = 'mischen' | 'haelfte' | 'endlos' | 'rest' | 'ablage' | 'gleich';
export const BUGS: readonly Bug[] = ['mischen', 'haelfte', 'endlos', 'rest', 'ablage', 'gleich'];
export const GOOD: readonly string[] = [...MERGE_SORT_CODE, ...MERGE_CODE];
const HEAD = MERGE_SORT_CODE.length;

/** Geänderte Zeilen: Nummer ab 1 → neue Fassung; `null` = die Zeile fehlt. */
const CHANGE: Record<Bug, Record<number, string | null>> = {
  mischen: { 7: null },
  haelfte: { 6: null },
  endlos: { 6: '    merge_sort(f, mid, hi)' },
  rest: { [HEAD + 12]: null, [HEAD + 13]: null, [HEAD + 14]: null },
  ablage: { [HEAD + 19]: '        f[t] = c[t]' },
  gleich: { [HEAD + 6]: '        if f[i] < f[k]:' },
};
/** Gezeigter Ausschnitt (Zeilen der richtigen Fassung) und erste betroffene Zeile. */
const VIEW: Record<Bug, { from: number; to: number; at: number }> = {
  mischen: { from: 1, to: HEAD, at: 7 },
  haelfte: { from: 1, to: HEAD, at: 6 },
  endlos: { from: 1, to: HEAD, at: 6 },
  rest: { from: HEAD + 5, to: HEAD + 19, at: HEAD + 12 },
  ablage: { from: HEAD + 9, to: HEAD + 19, at: HEAD + 19 },
  gleich: { from: HEAD + 1, to: HEAD + 11, at: HEAD + 6 },
};
const lineOf = (b: Bug, no: number): string | null => {
  const c = CHANGE[b];
  return no in c ? c[no]! : GOOD[no - 1]!;
};
const slice = (b: Bug, from: number, to: number): string[] => Array.from({ length: to - from + 1 }, (_, i) => lineOf(b, from + i)).filter((x) => x !== null);
/** Ganzes fehlerhaftes Programm. */
export const bugCode = (b: Bug): string[] => slice(b, 1, GOOD.length);
/** Ausschnitt, in dem der Fehler steckt. */
export const bugView = (b: Bug): string[] => slice(b, VIEW[b].from, VIEW[b].to);
/** Steht der Ausschnitt in `merge`? Dann beginnt er nicht unbedingt mit der Kopfzeile. */
export const inMerge = (b: Bug): boolean => VIEW[b].from > HEAD;
export const missing = (b: Bug): boolean => CHANGE[b][VIEW[b].at] === null;
/** Hervorgehobene Zeile im Ausschnitt (ab 1); fehlt etwas, ist es die Zeile davor. */
export const bugLine = (b: Bug): number => VIEW[b].at - VIEW[b].from + (missing(b) ? 0 : 1);
/** Richtige Zeilen an dieser Stelle. */
export const goodLines = (b: Bug): string[] =>
  Object.keys(CHANGE[b])
    .map(Number)
    .sort((x, y) => x - y)
    .map((no) => GOOD[no - 1]!);

const INPUT: Record<Bug, readonly number[]> = { mischen: [3, 1, 2], haelfte: [4, 3, 2, 1], endlos: [3, 1, 2], rest: [3, 4, 1, 2], ablage: [2, 1, 4, 3], gleich: [2, 1, 2] };
export const bugInput = (b: Bug): readonly number[] => INPUT[b];

export interface BugRun {
  out: number[];
  ids: number[];
  cmp: number;
  /** `endless`: Die Aufrufe hören nie auf. */
  end: 'ok' | 'endless';
}
/** Führt Merge Sort mit eingebautem Fehler aus; ohne Fehler ist es das richtige Verfahren. */
export function runBug(bug: Bug | null, input: readonly number[]): BugRun {
  const f = input.map((v, id) => ({ v, id }));
  let cmp = 0;
  const merge = (lo: number, mid: number, hi: number): void => {
    const c: typeof f = [];
    let [i, k] = [lo, mid + 1];
    while (i <= mid && k <= hi) {
      cmp++;
      const [a, b] = [f[i]!, f[k]!];
      if (bug === 'gleich' ? a.v < b.v : a.v <= b.v) {
        c.push(a);
        i++;
      } else {
        c.push(b);
        k++;
      }
    }
    if (bug !== 'rest') while (i <= mid) c.push(f[i++]!);
    while (k <= hi) c.push(f[k++]!);
    c.forEach((x, t) => (f[(bug === 'ablage' ? 0 : lo) + t] = x));
  };
  const sort = (lo: number, hi: number, deep: number): boolean => {
    if (lo >= hi) return true;
    // Tiefer als die Liste lang ist, geht es nur bei einem Aufruf ohne Ende
    if (deep > input.length) return false;
    const mid = Math.floor((lo + hi) / 2);
    if (!sort(lo, mid, deep + 1)) return false;
    if (bug !== 'haelfte' && !sort(bug === 'endlos' ? mid : mid + 1, hi, deep + 1)) return false;
    if (bug !== 'mischen') merge(lo, mid, hi);
    return true;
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
