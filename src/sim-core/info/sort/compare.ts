/**
 * Alle fünf Sortierverfahren mit derselben Zählung und demselben Schrittformat,
 * damit man sie nebeneinanderstellen kann. Gerechnet wird nicht neu: Die
 * Schritte kommen aus `simple.ts` und `divide.ts`.
 */
import { count } from '../fill';
import { txt, type Counters, type Step, type Txt } from '../steps';
import type { Role } from '../style';
import { mergeCount, mergeMoves, mergeTrace, quickWork, quickTrace, type DivideStep, type DivideTrace, type PivotRule, type SortItem } from './divide';
import { ALGO_SHORT, counterNames, makeInput, RANDOM_RUNS, runSort, STABLE, type Algo, type CostKind, type Metric, type SortRun, type SortState } from './simple';

export type AnyAlgo = Algo | 'merge' | 'quick';
/** Die fünf Verfahren im Vergleich (Bubble Sort mit Abbruch). */
export const FIVE = ['bubblestop', 'selection', 'insertion', 'merge', 'quick'] as const;
export type FiveAlgo = (typeof FIVE)[number];

export const ANY_SHORT: Record<AnyAlgo, Txt> = { ...ALGO_SHORT, merge: txt('Merge Sort', 'Merge Sort'), quick: txt('Quicksort', 'Quicksort') };
export const ANY_STABLE: Record<AnyAlgo, boolean> = { ...STABLE, merge: true, quick: false };

/** Zählernamen: Vergleiche und die Art der Bewegung. */
export function anyCounterNames(algo: AnyAlgo): [string, string] {
  if (algo === 'merge') return ['comparisons', 'placed'];
  if (algo === 'quick') return ['comparisons', 'swaps'];
  return counterNames(algo);
}

export interface AnyRun extends Pick<SortRun, 'input' | 'result' | 'resultIds' | 'steps' | 'counters'> {
  algo: AnyAlgo;
}

/** Liste während des Mischens: vorn die neue Liste, dahinter die Reste beider Teile. */
function mergingView(s: DivideStep): { items: SortItem[]; at: number; heads: number[] } | null {
  const m = s.merge;
  const node = s.nodes.find((n) => n.id === s.seg);
  if (!m || !node) return null;
  const left = m.from <= m.mid;
  const i = m.i + (left ? 1 : 0);
  const k = m.k + (left ? 0 : 1);
  const items = [...m.before];
  const rest = [...m.before.slice(i, m.mid + 1), ...m.before.slice(k, node.hi + 1)];
  [...m.c, ...rest].forEach((x, t) => (items[node.lo + t] = x));
  const at = node.lo + m.c.length - 1;
  const heads = [i <= m.mid ? at + 1 : -1, k <= node.hi ? at + 1 + (m.mid + 1 - i) : -1].filter((p) => p >= 0);
  return { items, at, heads };
}

function fromTrace(algo: 'merge' | 'quick', input: readonly number[], trace: DivideTrace): AnyRun {
  const move = anyCounterNames(algo)[1];
  let moved = 0;
  const steps: Step<SortState>[] = trace.steps.map((s) => {
    let items: readonly SortItem[] = s.f;
    const roles: (Role | null)[] = s.f.map(() => null);
    const node = s.nodes.find((n) => n.id === s.seg);
    const merging = mergingView(s);
    if (merging) {
      moved++;
      items = merging.items;
      merging.heads.forEach((p) => (roles[p] = 'compare'));
      roles[merging.at] = 'swap';
    } else if (s.part && node) {
      const { i, k, smaller, m } = s.part;
      const swapped = s.kind === 'pivot' ? m !== node.hi : s.kind === 'look' ? smaller && i !== k - 1 : k !== node.hi;
      if (swapped) moved++;
      if (s.kind !== 'place') roles[node.hi] = 'current';
      if (s.kind === 'look') {
        roles[i] = 'compare';
        if (swapped) roles[k - 1] = 'swap';
      }
    }
    for (const p of s.fixed) roles[p] = 'done';
    if (s.kind === 'end') roles.fill('done');
    const counters: Counters = { comparisons: s.cmp, [move]: moved };
    return {
      state: { values: items.map((x) => x.v), ids: items.map((x) => x.id), roles, ptrs: [], vars: [], sorted: 0 },
      line: s.line,
      text: s.kind === 'end' ? txt('Fertig: Die Reihung ist sortiert.', 'Done: the array is sorted.') : txt(`${count(s.cmp, 'Vergleich', 'Vergleiche')} bisher.`, `${count(s.cmp, 'comparison', 'comparisons')} so far.`),
      counters,
    };
  });
  const last = steps[steps.length - 1]!;
  return { algo, input: [...input], result: last.state.values, resultIds: last.state.ids, steps, counters: last.counters };
}

/** Führt eines der Verfahren aus und zeichnet alle Schritte auf. */
export function runAny(algo: AnyAlgo, input: readonly number[], rule: PivotRule = 'letztes', seed = 1): AnyRun {
  if (algo === 'merge') return fromTrace(algo, input, mergeTrace(input));
  if (algo === 'quick') return fromTrace(algo, input, quickTrace(input, rule, seed));
  return runSort(algo, input);
}

export interface Work {
  cmp: number;
  mov: number;
}
/** Einfache Verfahren ohne Aufzeichnung: dieselben Zahlen wie `runSort`, aber schnell genug für 1000 Werte. */
function countSimple(algo: Algo, input: readonly number[]): Work {
  const f = [...input];
  const n = f.length;
  let cmp = 0;
  let mov = 0;
  const swap = (a: number, b: number): void => {
    const x = f[a]!;
    f[a] = f[b]!;
    f[b] = x;
    mov++;
  };
  if (algo === 'insertion') {
    for (let i = 1; i < n; i++) {
      const x = f[i]!;
      let j = i - 1;
      for (; j >= 0; j--) {
        cmp++;
        if (f[j]! <= x) break;
        f[j + 1] = f[j]!;
        mov++;
      }
      f[j + 1] = x;
    }
    return { cmp, mov };
  }
  for (let i = 0; i < n - 1; i++) {
    const before = mov;
    if (algo === 'selection') {
      let m = i;
      for (let j = i + 1; j < n; j++) if (f[j]! < f[m]!) m = j;
      cmp += n - 1 - i;
      if (m !== i) swap(i, m);
    } else {
      for (let j = 0; j < n - 1 - i; j++) if (f[j]! > f[j + 1]!) swap(j, j + 1);
      cmp += n - 1 - i;
      if (algo === 'bubblestop' && mov === before) break;
    }
  }
  return { cmp, mov };
}

/** Nur zählen, auch für große Eingaben. */
export function workOf(algo: AnyAlgo, input: readonly number[], rule: PivotRule = 'letztes', seed = 1): Work {
  if (algo === 'merge') return { cmp: mergeCount(input), mov: mergeMoves(input.length) };
  if (algo === 'quick') {
    const q = quickWork(input, rule, seed);
    return { cmp: q.cmp, mov: q.swaps };
  }
  return countSimple(algo, input);
}

/**
 * Aufwand wie `cost`, aber für alle Verfahren und größere n. „Zufällig“ mittelt
 * bis n = 64 über `RANDOM_RUNS` Reihen, darüber genügt eine einzige.
 */
export function anyCost(algo: AnyAlgo, kind: CostKind, n: number, metric: Metric, rule: PivotRule = 'letztes'): number {
  const one = (seed: number): number => {
    const w = workOf(algo, makeInput(kind, n, seed, n), rule, seed);
    return metric === 'comparisons' ? w.cmp : w.mov;
  };
  const runs = kind === 'random' ? (n <= 64 ? RANDOM_RUNS : 1) : rule === 'zufall' && algo === 'quick' ? (n <= 64 ? RANDOM_RUNS : 1) : 1;
  let sum = 0;
  for (let s = 1; s <= runs; s++) sum += one(s);
  return sum / runs;
}
