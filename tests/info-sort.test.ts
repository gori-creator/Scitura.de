/**
 * Tests des gemeinsamen Sortier-Kerns (`src/sim-core/info/sort`): Merge Sort und
 * Quicksort mit Baum der Teile, dazu die Gegenprobe aller fünf Verfahren im
 * Interpreter der Lehrsprache. Bubble Sort, Selection Sort und Insertion Sort
 * prüft `sortieren.test.ts` ausführlich.
 */
import { describe, expect, it } from 'vitest';
import { seededRandom } from '../src/sim-core';
import {
  ALGOS,
  CODE,
  INPUT_KINDS,
  MERGE_CODE,
  MERGE_LINE,
  MERGE_SORT_CODE,
  PIVOT_RULES,
  bestDepth,
  bestQuick,
  makeInput,
  medianOfThree,
  mergeBounds,
  mergeCount,
  mergeTrace,
  pairs,
  quickCode,
  quickCount,
  quickLines,
  quickTrace,
  runSort,
  toItems,
  traceCalls,
  valuesOf,
  type DivideTrace,
} from '../src/sim-core/info';

const up = (x: number, y: number) => x - y;
const sorted = (a: readonly number[]) => [...a].sort(up);
const line = (kind: 'sorted' | 'reversed', n: number) => Array.from({ length: n }, (_, i) => (kind === 'sorted' ? i + 1 : n - i));
/** Eingaben mit allen Randfällen: leer, ein Wert, gleiche Werte, sortiert, umgekehrt, zufällig. */
const INPUTS: number[][] = [[], [7], [2, 1], [1, 2], [3, 3, 3, 3], [5, 1, 5, 1, 5], ...INPUT_KINDS.flatMap((k) => [3, 6, 8, 12].flatMap((n) => [1, 2, 3].map((s) => makeInput(k, n, s))))];
const last = <T>(a: readonly T[]) => a[a.length - 1]!;

describe('Einfache Verfahren', () => {
  it('Der angezeigte Programmtext sortiert im Interpreter der Lehrsprache', () => {
    for (const a of ALGOS)
      for (const input of INPUTS) {
        const name = /def (\w+)/.exec(CODE[a][0]!)![1]!;
        const out = traceCalls([...CODE[a], `f = [${input.join(', ')}]`, `${name}(f)`, 'print(f)'].join('\n'));
        expect(out.output, a).toEqual([`[${sorted(input).join(', ')}]`]);
      }
  });
  it('Alle fünf Verfahren kommen zum selben Ergebnis', () => {
    for (const input of INPUTS) {
      const want = sorted(input);
      for (const a of ALGOS) expect(runSort(a, input).result).toEqual(want);
      expect(valuesOf(last(mergeTrace(input).steps).f)).toEqual(want);
      for (const r of PIVOT_RULES) expect(valuesOf(last(quickTrace(input, r).steps).f)).toEqual(want);
    }
  });
});

describe('Schritte', () => {
  const traces = (input: number[]): DivideTrace[] => [mergeTrace(input), ...PIVOT_RULES.map((r) => quickTrace(input, r, 2))];

  it('sortieren und sind in jedem Schritt eine Umordnung der Eingabe', () => {
    for (const input of INPUTS)
      for (const t of traces(input)) {
        for (const s of t.steps) expect(sorted(valuesOf(s.f))).toEqual(sorted(input));
        expect(valuesOf(last(t.steps).f)).toEqual(sorted(input));
        expect(last(t.steps).cmp).toBe(t.cmp);
      }
  });
  it('zählen dasselbe wie die schnelle Zählung', () => {
    for (const input of INPUTS) {
      expect(mergeTrace(input).cmp).toBe(mergeCount(input));
      for (const r of PIVOT_RULES) expect(quickTrace(input, r, 2).cmp).toBe(quickCount(input, r, 2).cmp);
    }
  });
  it('Merge Sort: Jeder fertige Teil ist sortiert, vor dem Mischen ändert sich nichts', () => {
    for (const input of INPUTS) {
      const t = mergeTrace(input);
      const first = t.steps.findIndex((s) => s.kind === 'take');
      for (const s of t.steps.slice(0, Math.max(0, first))) expect(valuesOf(s.f)).toEqual(input);
      for (const s of t.steps)
        for (const n of s.nodes) {
          const v = n.items.filter((x) => x !== null).map((x) => x.v);
          if (n.state === 'done' || n.state === 'work') expect(v).toEqual(sorted(v));
          expect(n.items).toHaveLength(n.hi - n.lo + 1);
        }
    }
  });
  it('Merge Sort ist stabil', () => {
    for (const input of INPUTS) {
      const f = last(mergeTrace(input).steps).f;
      for (let i = 1; i < f.length; i++) if (f[i]!.v === f[i - 1]!.v) expect(f[i]!.id).toBeGreaterThan(f[i - 1]!.id);
    }
  });
  it('Quicksort ist in dieser Fassung nicht stabil', () => {
    const f = last(quickTrace([2, 2, 3], 'letztes').steps).f;
    expect(f.map((x) => `${x.v}${'abc'[x.id]}`)).toEqual(['2b', '2a', '3c']);
  });
  it('Quicksort: Nach jedem Blick stehen links kleinere, dann nicht kleinere Werte', () => {
    for (const input of INPUTS)
      for (const r of PIVOT_RULES) {
        for (const s of quickTrace(input, r, 3).steps) {
          if (!s.part) continue;
          const seg = s.nodes.find((n) => n.id === s.seg)!;
          const v = valuesOf(s.f);
          const placed = s.kind === 'place';
          const pivot = v[placed ? s.part.k : seg.hi]!;
          for (let j = seg.lo; j < s.part.k; j++) expect(v[j]!).toBeLessThan(pivot);
          for (let j = s.part.k + (placed ? 1 : 0); j <= Math.min(s.part.i, seg.hi - (placed ? 0 : 1)); j++) expect(v[j]!).toBeGreaterThanOrEqual(pivot);
        }
      }
  });
  it('Quicksort: Endgültige Plätze ändern sich nie mehr', () => {
    for (const input of INPUTS)
      for (const r of PIVOT_RULES) {
        const goal = sorted(input);
        for (const s of quickTrace(input, r, 3).steps) for (const p of s.fixed) expect(s.f[p]!.v).toBe(goal[p]);
      }
  });
  it('zeigen auf die passende Zeile im Programm', () => {
    const code = [...MERGE_SORT_CODE, ...MERGE_CODE];
    const at = (n: number) => code[n - 1]!.trim();
    expect(at(MERGE_LINE.base)).toBe('return');
    expect(at(MERGE_LINE.mid)).toBe('mid = (lo + hi) // 2');
    expect([at(MERGE_LINE.takeLeft), at(MERGE_LINE.restLeft)]).toEqual(['c.append(f[i])', 'c.append(f[i])']);
    expect([at(MERGE_LINE.takeRight), at(MERGE_LINE.restRight)]).toEqual(['c.append(f[k])', 'c.append(f[k])']);
    expect(at(MERGE_LINE.write)).toBe('f[lo + t] = c[t]');
    for (const r of PIVOT_RULES) {
      const [q, l] = [quickCode(r), quickLines(r)];
      expect([l.base, l.pivot, l.look, l.swap, l.place].map((n) => q[n - 1]!.trim())).toEqual(['return', 'pivot = f[hi]', 'if f[i] < pivot:', 'f[i], f[k] = f[k], f[i]', 'f[k], f[hi] = f[hi], f[k]']);
    }
  });
});

describe('Der angezeigte Programmtext', () => {
  const run = (code: string[], call: string, input: number[]) => traceCalls([...code, '', `f = [${input.join(', ')}]`, call, 'print(f)'].join('\n'));
  it('sortiert im Interpreter der Lehrsprache', () => {
    for (const input of INPUTS) {
      const hi = input.length - 1;
      const want = `[${sorted(input).join(', ')}]`;
      expect(run([...MERGE_SORT_CODE, '', ...MERGE_CODE], `merge_sort(f, 0, ${hi})`, input).output).toEqual([want]);
      for (const r of ['letztes', 'erstes', 'mitte'] as const) expect(run(quickCode(r), `quicksort(f, 0, ${hi})`, input).output, r).toEqual([want]);
    }
  });
  it('ruft Quicksort für dieselben Teile auf wie die Anzeige', () => {
    for (const input of INPUTS.filter((x) => x.length > 0)) {
      const t = run(quickCode('letztes'), `quicksort(f, 0, ${input.length - 1})`, input);
      const calls = t.nodes.filter((n) => n.name === 'quicksort').map((n) => n.args.slice(1).join(','));
      const mine = last(quickTrace(input, 'letztes').steps).nodes.map((n) => `${n.lo},${n.hi}`);
      // Aufrufe für leere Teile zeigt die Simulation nicht
      expect(calls.filter((c) => Number(c.split(',')[0]) <= Number(c.split(',')[1]))).toEqual(mine);
    }
  });
});

describe('Zahl der Vergleiche', () => {
  it('Prüfwerte Merge Sort', () => {
    expect(mergeBounds(8)).toEqual({ min: 12, max: 17 });
    expect(mergeCount(makeInput('sorted', 8))).toBe(12);
    expect(mergeBounds(1)).toEqual({ min: 0, max: 0 });
    // Alle 5040 Reihenfolgen von 7 Werten schöpfen die Grenzen aus
    const seen = new Set<number>();
    const all = (a: number[], rest: number[]): void => {
      if (!rest.length) seen.add(mergeCount(a));
      rest.forEach((x, i) => all([...a, x], [...rest.slice(0, i), ...rest.slice(i + 1)]));
    };
    all([], [1, 2, 3, 4, 5, 6, 7]);
    expect(Math.min(...seen)).toBe(mergeBounds(7).min);
    expect(Math.max(...seen)).toBe(mergeBounds(7).max);
  });
  it('Prüfwerte Quicksort', () => {
    for (const n of [2, 8, 15, 127]) {
      for (const kind of ['sorted', 'reversed'] as const) expect(quickCount(line(kind, n), 'letztes')).toEqual({ cmp: pairs(n), depth: n });
      expect(quickCount(Array(n).fill(4), 'median').cmp).toBeGreaterThanOrEqual(pairs(n));
      expect(quickCount(Array(n).fill(4), 'mitte')).toEqual({ cmp: pairs(n), depth: n });
    }
    expect([bestQuick(7), bestQuick(15), bestQuick(1), bestQuick(0)]).toEqual([10, 34, 0, 0]);
    for (const n of [7, 15, 31, 127]) expect(quickCount(line('sorted', n), 'mitte')).toEqual({ cmp: bestQuick(n), depth: bestDepth(n) });
  });
  it('bestQuick ist wirklich das Minimum', () => {
    const best = [0, 0];
    for (let n = 2; n <= 40; n++) best[n] = n - 1 + Math.min(...Array.from({ length: n }, (_, l) => best[l]! + best[n - 1 - l]!));
    for (let n = 0; n <= 40; n++) expect(bestQuick(n)).toBe(best[n]);
  });
  it('Quicksort bleibt zwischen bestem und schlechtestem Fall', () => {
    for (const kind of INPUT_KINDS)
      for (const n of [3, 15, 31])
        for (const r of PIVOT_RULES) {
          const { cmp } = quickCount(makeInput(kind, n), r);
          expect(cmp).toBeGreaterThanOrEqual(bestQuick(n));
          if (r !== 'median') expect(cmp).toBeLessThanOrEqual(pairs(n));
        }
  });
  it('Median aus drei findet den mittleren Wert', () => {
    const rand = seededRandom(5);
    for (let t = 0; t < 200; t++) {
      const f = toItems([0, 1, 2].map(() => Math.floor(rand() * 4)));
      const { m, cmp } = medianOfThree(f, 0, 2);
      expect(f[m]!.v).toBe(sorted(valuesOf(f))[1]);
      expect([2, 3]).toContain(cmp);
    }
  });
});
