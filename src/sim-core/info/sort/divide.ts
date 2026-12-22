/**
 * Merge Sort und Quicksort als Folge von Schritten mit dem Baum der Teile, dazu
 * das schnelle Zählen der Vergleiche (auch für große Eingaben).
 *
 * Jedes Verfahren steht genau einmal hier; Zählen und Zeigen benutzen denselben
 * Kern (`mergeCore`, `quickCore`), der über `on…`-Rufe mitteilt, was geschieht.
 */
import { seededRandom } from '../../anim';

/** Wert mit Herkunft (Platz in der Eingabe), damit gleiche Werte unterscheidbar bleiben. */
export interface SortItem {
  v: number;
  id: number;
}
export const toItems = (values: readonly number[]): SortItem[] => values.map((v, id) => ({ v, id }));
export const valuesOf = (items: readonly SortItem[]): number[] => items.map((x) => x.v);

/** Teil `f[lo] … f[hi]` der Liste auf der Ebene `depth` (0 = ganze Liste). */
export interface SortPart {
  id: number;
  lo: number;
  hi: number;
  depth: number;
  /** Nummer des Teils, aus dem dieser entstanden ist; −1 bei der ganzen Liste. */
  parent: number;
}

/* ------------------------------------------------------------------ */
/* Merge Sort                                                           */
/* ------------------------------------------------------------------ */

interface MergeHooks {
  onOpen?: (s: SortPart) => void;
  onSingle?: (s: SortPart) => void;
  onMergeStart?: (s: SortPart, mid: number) => void;
  /** Ein Wert wandert in die neue Liste. `compared`: Es gab dafür einen Vergleich (i gegen k). */
  onTake?: (s: SortPart, from: number, i: number, k: number, compared: boolean, c: readonly SortItem[]) => void;
  onWritten?: (s: SortPart) => void;
}

/** Merge Sort; ändert `f` und gibt die Zahl der Vergleiche zurück. */
function mergeCore(f: SortItem[], hooks: MergeHooks = {}): number {
  let cmp = 0;
  let segs = 0;
  const sort = (lo: number, hi: number, depth: number, parent: number): void => {
    const s: SortPart = { id: segs++, lo, hi, depth, parent };
    hooks.onOpen?.(s);
    if (lo >= hi) {
      hooks.onSingle?.(s);
      return;
    }
    const mid = Math.floor((lo + hi) / 2);
    sort(lo, mid, depth + 1, s.id);
    sort(mid + 1, hi, depth + 1, s.id);
    hooks.onMergeStart?.(s, mid);
    const c: SortItem[] = [];
    let i = lo;
    let k = mid + 1;
    while (i <= mid || k <= hi) {
      const both = i <= mid && k <= hi;
      if (both) cmp++;
      const left = both ? f[i]!.v <= f[k]!.v : i <= mid;
      const from = left ? i : k;
      c.push(f[from]!);
      hooks.onTake?.(s, from, i, k, both, c);
      if (left) i++;
      else k++;
    }
    for (let t = 0; t < c.length; t++) f[lo + t] = c[t]!;
    hooks.onWritten?.(s);
  };
  if (f.length) sort(0, f.length - 1, 0, -1);
  return cmp;
}

/* ------------------------------------------------------------------ */
/* Quicksort                                                            */
/* ------------------------------------------------------------------ */

export type PivotRule = 'letztes' | 'erstes' | 'mitte' | 'zufall' | 'median';
export const PIVOT_RULES: readonly PivotRule[] = ['letztes', 'erstes', 'mitte', 'zufall', 'median'];

interface QuickHooks {
  onOpen?: (s: SortPart) => void;
  onSingle?: (s: SortPart) => void;
  /** Der Pivot steht jetzt am Ende des Teils; vorher stand er auf `m`. */
  onPivot?: (s: SortPart, m: number, extra: number) => void;
  /** Vergleich von f[i] mit dem Pivot; `k` ist die Grenze danach. */
  onLook?: (s: SortPart, i: number, k: number, smaller: boolean) => void;
  onPlace?: (s: SortPart, p: number) => void;
}

/** Platz des Medians aus erstem, mittlerem und letztem Element, mit der Zahl der Vergleiche. */
export function medianOfThree(f: readonly SortItem[], lo: number, hi: number): { m: number; cmp: number } {
  const mid = Math.floor((lo + hi) / 2);
  const [a, b, c] = [f[lo]!.v, f[mid]!.v, f[hi]!.v];
  if (a < b) {
    if (b < c) return { m: mid, cmp: 2 };
    return { m: a < c ? hi : lo, cmp: 3 };
  }
  if (a < c) return { m: lo, cmp: 2 };
  return { m: b < c ? hi : mid, cmp: 3 };
}

/** Quicksort nach Lomuto; ändert `f` und gibt die Zahl der Vergleiche zurück. */
function quickCore(f: SortItem[], rule: PivotRule, rand: () => number, hooks: QuickHooks = {}): { cmp: number; depth: number; swaps: number } {
  let cmp = 0;
  let swaps = 0;
  let segs = 0;
  let deepest = 0;
  const swap = (a: number, b: number) => {
    swaps++;
    [f[a], f[b]] = [f[b]!, f[a]!];
  };
  // Eigener Stapel statt Rekursion: Im schlechtesten Fall wären es Tausende Ebenen
  const todo: { lo: number; hi: number; depth: number; parent: number }[] = [{ lo: 0, hi: f.length - 1, depth: 0, parent: -1 }];
  while (todo.length) {
    const { lo, hi, depth, parent } = todo.pop()!;
    // Leere Teile: Der Aufruf endet sofort
    if (lo > hi) continue;
    const s: SortPart = { id: segs++, lo, hi, depth, parent };
    deepest = Math.max(deepest, depth + 1);
    hooks.onOpen?.(s);
    if (lo === hi) {
      hooks.onSingle?.(s);
      continue;
    }
    let m = hi;
    let extra = 0;
    if (rule === 'erstes') m = lo;
    else if (rule === 'mitte') m = Math.floor((lo + hi) / 2);
    else if (rule === 'zufall') m = lo + Math.floor(rand() * (hi - lo + 1));
    else if (rule === 'median' && hi - lo >= 2) ({ m, cmp: extra } = medianOfThree(f, lo, hi));
    cmp += extra;
    if (m !== hi) swap(m, hi);
    hooks.onPivot?.(s, m, extra);
    const pivot = f[hi]!.v;
    let k = lo;
    for (let i = lo; i < hi; i++) {
      cmp++;
      const smaller = f[i]!.v < pivot;
      if (smaller) {
        if (i !== k) swap(i, k);
        k++;
      }
      hooks.onLook?.(s, i, k, smaller);
    }
    if (k !== hi) swap(k, hi);
    hooks.onPlace?.(s, k);
    todo.push({ lo: k + 1, hi, depth: depth + 1, parent: s.id }, { lo, hi: k - 1, depth: depth + 1, parent: s.id });
  }
  return { cmp, depth: deepest, swaps };
}

/* ------------------------------------------------------------------ */
/* Schritte für die Anzeige                                             */
/* ------------------------------------------------------------------ */

export type PartState = 'open' | 'split' | 'work' | 'done';
/** Ein Teil im Baum, so wie er in diesem Schritt aussieht. */
export interface PartNode extends SortPart {
  state: PartState;
  /** Inhalt; beim Mischen noch freie Plätze sind `null`. */
  items: readonly (SortItem | null)[];
  /** Quicksort: Platz des Pivots (Index in f), sobald er feststeht. */
  pivot?: number;
}
export type DivideKind = 'start' | 'open' | 'single' | 'split' | 'take' | 'rest' | 'written' | 'pivot' | 'look' | 'place' | 'end';
export interface DivideStep {
  kind: DivideKind;
  /** Teil, an dem gearbeitet wird; −1 am Anfang und am Ende. */
  seg: number;
  /** Zeile im angezeigten Programm (ab 1), 0 = keine. */
  line: number;
  nodes: readonly PartNode[];
  /** Ganze Liste nach diesem Schritt. */
  f: readonly SortItem[];
  cmp: number;
  /** Bereits endgültige Plätze (nur Quicksort). */
  fixed: readonly number[];
  /** Merge Sort: Zeiger vor dem Schritt, Platz des genommenen Werts, neue Liste. */
  merge?: { mid: number; i: number; k: number; from: number; c: readonly SortItem[]; before: readonly SortItem[] };
  /** Quicksort: betrachteter Platz, Grenze danach, war der Wert kleiner? */
  part?: { i: number; k: number; smaller: boolean; m: number; extra: number };
}
export interface DivideTrace {
  steps: DivideStep[];
  cmp: number;
  depth: number;
  input: readonly SortItem[];
}

/** Sammelt Schritte; die Knoten werden je Schritt neu angelegt, alte bleiben unverändert. */
class Recorder {
  steps: DivideStep[] = [];
  nodes: PartNode[] = [];
  cmp = 0;
  depth = 0;
  fixed: number[] = [];
  constructor(private f: SortItem[]) {}
  add(s: SortPart): void {
    this.depth = Math.max(this.depth, s.depth + 1);
    this.nodes = [...this.nodes, { ...s, state: 'open', items: this.f.slice(s.lo, s.hi + 1) }];
  }
  set(id: number, change: Partial<PartNode>): void {
    this.nodes = this.nodes.map((n) => (n.id === id ? { ...n, ...change } : n));
  }
  part(s: SortPart): SortItem[] {
    return this.f.slice(s.lo, s.hi + 1);
  }
  push(kind: DivideKind, seg: number, line: number, more: Partial<DivideStep> = {}): void {
    this.steps.push({ kind, seg, line, nodes: this.nodes, f: [...this.f], cmp: this.cmp, fixed: [...this.fixed], ...more });
  }
}

export function mergeTrace(values: readonly number[]): DivideTrace {
  const input = toItems(values);
  const f = [...input];
  const rec = new Recorder(f);
  rec.push('start', -1, 0);
  let mid = 0;
  let before: SortItem[] = [];
  const total = mergeCore(f, {
    onOpen: (s) => {
      if (s.parent >= 0) rec.set(s.parent, { state: 'split' });
      rec.add(s);
      if (s.lo < s.hi) rec.push('open', s.id, MERGE_LINE.mid);
    },
    onSingle: (s) => {
      rec.set(s.id, { state: 'done' });
      rec.push('single', s.id, MERGE_LINE.base);
    },
    onMergeStart: (s, m) => {
      mid = m;
      before = [...f];
      rec.set(s.id, { state: 'work', items: rec.part(s).map(() => null) });
    },
    onTake: (s, from, i, k, compared, c) => {
      if (compared) rec.cmp++;
      rec.set(s.id, { items: rec.part(s).map((_, t) => c[t] ?? null) });
      const left = from <= mid;
      rec.push(compared ? 'take' : 'rest', s.id, compared ? (left ? MERGE_LINE.takeLeft : MERGE_LINE.takeRight) : left ? MERGE_LINE.restLeft : MERGE_LINE.restRight, { merge: { mid, i, k, from, c: [...c], before } });
    },
    onWritten: (s) => {
      rec.set(s.id, { state: 'done', items: rec.part(s) });
      rec.push('written', s.id, MERGE_LINE.write);
    },
  });
  rec.push('end', -1, 0);
  return { steps: rec.steps, cmp: total, depth: rec.depth, input };
}

export function quickTrace(values: readonly number[], rule: PivotRule, seed = 1): DivideTrace {
  const input = toItems(values);
  const f = [...input];
  const rec = new Recorder(f);
  const line = quickLines(rule);
  rec.push('start', -1, 0);
  let m = 0;
  let extra = 0;
  const { cmp, depth } = quickCore(f, rule, seededRandom(seed * 31 + 5), {
    onOpen: (s) => rec.add(s),
    onSingle: (s) => {
      rec.set(s.id, { state: 'done' });
      rec.fixed.push(s.lo);
      rec.push('single', s.id, line.base);
    },
    onPivot: (s, at, more) => {
      m = at;
      extra = more;
      rec.cmp += more;
      rec.set(s.id, { state: 'work', items: rec.part(s), pivot: s.hi });
      rec.push('pivot', s.id, line.pivot, { part: { i: s.lo - 1, k: s.lo, smaller: false, m, extra } });
    },
    onLook: (s, i, k, smaller) => {
      rec.cmp++;
      rec.set(s.id, { items: rec.part(s) });
      rec.push('look', s.id, smaller ? line.swap : line.look, { part: { i, k, smaller, m, extra } });
    },
    onPlace: (s, p) => {
      rec.fixed.push(p);
      rec.set(s.id, { state: 'split', items: rec.part(s), pivot: p });
      rec.push('place', s.id, line.place, { part: { i: s.hi, k: p, smaller: false, m, extra } });
    },
  });
  rec.push('end', -1, 0);
  return { steps: rec.steps, cmp, depth, input };
}

/* ------------------------------------------------------------------ */
/* Programme (Lehrsprache)                                              */
/* ------------------------------------------------------------------ */

/** Merge Sort: zwei Funktionen; Zeilen über beide durchgezählt. */
export const MERGE_SORT_CODE = ['def merge_sort(f, lo, hi):', '    if lo >= hi:', '        return', '    mid = (lo + hi) // 2', '    merge_sort(f, lo, mid)', '    merge_sort(f, mid + 1, hi)', '    merge(f, lo, mid, hi)'];
export const MERGE_CODE = [
  'def merge(f, lo, mid, hi):',
  '    c = []',
  '    i = lo',
  '    k = mid + 1',
  '    while i <= mid and k <= hi:',
  '        if f[i] <= f[k]:',
  '            c.append(f[i])',
  '            i = i + 1',
  '        else:',
  '            c.append(f[k])',
  '            k = k + 1',
  '    while i <= mid:',
  '        c.append(f[i])',
  '        i = i + 1',
  '    while k <= hi:',
  '        c.append(f[k])',
  '        k = k + 1',
  '    for t in range(len(c)):',
  '        f[lo + t] = c[t]',
];
/** Zeilen von `merge` zählen nach denen von `merge_sort` weiter. */
const M = MERGE_SORT_CODE.length;
export const MERGE_LINE = { base: 3, mid: 4, takeLeft: M + 7, takeRight: M + 10, restLeft: M + 13, restRight: M + 16, write: M + 19 } as const;

const PIVOT_PICK: Record<PivotRule, string | null> = {
  letztes: null,
  erstes: 'm = lo',
  mitte: 'm = (lo + hi) // 2',
  zufall: 'm = random_int(lo, hi)',
  median: 'm = median_index(f, lo, hi)',
};
export function quickCode(rule: PivotRule): string[] {
  const pick = PIVOT_PICK[rule];
  return [
    'def quicksort(f, lo, hi):',
    '    if lo >= hi:',
    '        return',
    '    p = partition(f, lo, hi)',
    '    quicksort(f, lo, p - 1)',
    '    quicksort(f, p + 1, hi)',
    '',
    'def partition(f, lo, hi):',
    ...(pick ? [`    ${pick}`, '    f[m], f[hi] = f[hi], f[m]'] : []),
    '    pivot = f[hi]',
    '    k = lo',
    '    for i in range(lo, hi):',
    '        if f[i] < pivot:',
    '            f[i], f[k] = f[k], f[i]',
    '            k = k + 1',
    '    f[k], f[hi] = f[hi], f[k]',
    '    return k',
  ];
}
export function quickLines(rule: PivotRule): { base: number; pivot: number; look: number; swap: number; place: number } {
  const code = quickCode(rule);
  const at = (s: string) => code.findIndex((l) => l.trim() === s) + 1;
  return { base: 3, pivot: at('pivot = f[hi]'), look: at('if f[i] < pivot:'), swap: at('f[i], f[k] = f[k], f[i]'), place: at('f[k], f[hi] = f[hi], f[k]') };
}

/* ------------------------------------------------------------------ */
/* Zählen                                                               */
/* ------------------------------------------------------------------ */

export function mergeCount(values: readonly number[]): number {
  return mergeCore(toItems(values));
}
export function quickCount(values: readonly number[], rule: PivotRule, seed = 1): { cmp: number; depth: number } {
  const { cmp, depth } = quickCore(toItems(values), rule, seededRandom(seed * 31 + 5));
  return { cmp, depth };
}
/** Vergleiche und Vertauschungen von Quicksort (derselbe Lauf wie `quickCount`). */
export function quickWork(values: readonly number[], rule: PivotRule, seed = 1): { cmp: number; swaps: number } {
  const { cmp, swaps } = quickCore(toItems(values), rule, seededRandom(seed * 31 + 5));
  return { cmp, swaps };
}
/** Merge Sort: So oft wird ein Wert in eine neue Liste gelegt (Summe aller Teillängen ab zwei Werten). */
export function mergeMoves(n: number): number {
  return n <= 1 ? 0 : n + mergeMoves(Math.ceil(n / 2)) + mergeMoves(Math.floor(n / 2));
}
/** Ebenen eines ausgeglichenen Baums mit n Werten: ⌊log₂ n⌋ + 1. */
export const bestDepth = (n: number): number => (n < 1 ? 0 : Math.floor(Math.log2(n)) + 1);
/** Kleinste Zahl von Vergleichen bei Quicksort: Der Pivot landet immer in der Mitte. */
export function bestQuick(n: number): number {
  if (n <= 1) return 0;
  const left = Math.floor((n - 1) / 2);
  return n - 1 + bestQuick(left) + bestQuick(n - 1 - left);
}
/** Größte und kleinste Zahl von Vergleichen bei Merge Sort. */
export function mergeBounds(n: number): { min: number; max: number } {
  if (n <= 1) return { min: 0, max: 0 };
  const a = Math.ceil(n / 2);
  const b = n - a;
  const [x, y] = [mergeBounds(a), mergeBounds(b)];
  return { min: x.min + y.min + Math.min(a, b), max: x.max + y.max + n - 1 };
}

/** Form des Baums bei Quicksort ohne einzelne Schritte, auch für große Eingaben. */
export interface QuickShape {
  parts: (SortPart & { pivot: number })[];
  depth: number;
  cmp: number;
}
export function quickShape(values: readonly number[], rule: PivotRule, seed = 1): QuickShape {
  const parts: QuickShape['parts'] = [];
  const { cmp, depth } = quickCore(toItems(values), rule, seededRandom(seed * 31 + 5), {
    onSingle: (s) => parts.push({ ...s, pivot: s.lo }),
    onPlace: (s, p) => parts.push({ ...s, pivot: p }),
  });
  return { parts, depth, cmp };
}
