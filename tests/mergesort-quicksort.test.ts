import { describe, expect, it } from 'vitest';
import { traceCalls } from '../src/sim-core/info';
import { seededRandom } from '../src/sim-core';
import {
  bestDepth,
  bestQuick,
  countFor,
  curveFor,
  INPUT_KINDS,
  insertionCount,
  makeInput,
  makeMergeTask,
  makeSplitTask,
  medianOfThree,
  mergeBounds,
  mergeCount,
  mergeTrace,
  MERGE_CODE,
  MERGE_LINE,
  MERGE_SORT_CODE,
  nextSide,
  pairs,
  parseOwn,
  PIVOT_RULES,
  playMerge,
  playSplit,
  quickCode,
  quickCount,
  quickLines,
  quickShape,
  quickTrace,
  raceShare,
  RACE_SIZES,
  SHAPE_SIZES,
  splitSide,
  toItems,
  valuesOf,
  type SortTrace,
} from '../src/simulations/informatik/mergesort-quicksort/model';

const up = (x: number, y: number) => x - y;
const sorted = (a: readonly number[]) => [...a].sort(up);
/** Eingaben mit allen Randfällen: leer, ein Wert, gleiche Werte, sortiert, umgekehrt, zufällig. */
const INPUTS: number[][] = [[], [7], [2, 1], [1, 2], [3, 3, 3, 3], [5, 1, 5, 1, 5], ...INPUT_KINDS.flatMap((k) => [3, 6, 8, 12].flatMap((n) => [1, 2, 3].map((s) => makeInput(k, n, s))))];
const last = <T>(a: readonly T[]) => a[a.length - 1]!;

describe('Eingaben', () => {
  it('haben die verlangte Länge und Art', () => {
    for (const n of [2, 5, 8, 12, 127]) {
      expect(makeInput('sortiert', n)).toEqual(Array.from({ length: n }, (_, i) => i + 1));
      expect(makeInput('umgekehrt', n)).toEqual(Array.from({ length: n }, (_, i) => n - i));
      expect(sorted(makeInput('zufall', n, 4))).toEqual(makeInput('sortiert', n));
      expect(sorted(makeInput('fast', n, 4))).toEqual(makeInput('sortiert', n));
      expect(makeInput('gleich', n, 4)).toHaveLength(n);
      expect(new Set(makeInput('gleich', n, 4)).size).toBeLessThanOrEqual(3);
    }
    expect(makeInput('zufall', 8, 3)).toEqual(makeInput('zufall', 8, 3));
    expect(makeInput('zufall', 8, 3)).not.toEqual(makeInput('zufall', 8, 4));
  });
  it('liest eigene Zahlen und lässt Unbrauchbares weg', () => {
    expect(parseOwn('5, 2;  17 x 100 9')).toEqual([5, 2, 17, 9]);
    expect(parseOwn('')).toEqual([]);
    expect(parseOwn('1 '.repeat(40))).toHaveLength(12);
  });
});

describe('Schritte', () => {
  const traces = (input: number[]): SortTrace[] => [mergeTrace(input), ...PIVOT_RULES.map((r) => quickTrace(input, r, 2))];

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
    expect(mergeCount(makeInput('sortiert', 8))).toBe(12);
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
      for (const kind of ['sortiert', 'umgekehrt'] as const) expect(quickCount(makeInput(kind, n), 'letztes')).toEqual({ cmp: pairs(n), depth: n });
      expect(quickCount(Array(n).fill(4), 'median').cmp).toBeGreaterThanOrEqual(pairs(n));
      expect(quickCount(Array(n).fill(4), 'mitte')).toEqual({ cmp: pairs(n), depth: n });
    }
    expect([bestQuick(7), bestQuick(15), bestQuick(1), bestQuick(0)]).toEqual([10, 34, 0, 0]);
    for (const n of [7, 15, 31, 127]) expect(quickCount(makeInput('sortiert', n), 'mitte')).toEqual({ cmp: bestQuick(n), depth: bestDepth(n) });
  });
  it('bestQuick ist wirklich das Minimum', () => {
    const best = [0, 0];
    for (let n = 2; n <= 40; n++) best[n] = n - 1 + Math.min(...Array.from({ length: n }, (_, l) => best[l]! + best[n - 1 - l]!));
    for (let n = 0; n <= 40; n++) expect(bestQuick(n)).toBe(best[n]);
  });
  it('Quicksort bleibt zwischen bestem und schlechtestem Fall', () => {
    for (const kind of INPUT_KINDS)
      for (const n of SHAPE_SIZES)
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
  it('einfache Verfahren', () => {
    expect([pairs(8), pairs(1), pairs(4096)]).toEqual([28, 0, 8386560]);
    expect(insertionCount(makeInput('sortiert', 100))).toBe(99);
    expect(insertionCount(makeInput('umgekehrt', 100))).toBe(pairs(100));
    expect(insertionCount([])).toBe(0);
  });
  it('Vergleich: Reihenfolge der Verfahren je nach Eingabe', () => {
    const c = (a: 'merge' | 'quick' | 'insertion' | 'selection', k: 'zufall' | 'sortiert') => countFor(a, k, 1024, 'letztes');
    expect(c('merge', 'zufall')).toBeLessThan(c('quick', 'zufall'));
    expect(c('quick', 'zufall')).toBeLessThan(c('insertion', 'zufall') / 10);
    expect(c('insertion', 'zufall')).toBeLessThan(c('selection', 'zufall'));
    expect(c('insertion', 'sortiert')).toBe(1023);
    expect(c('quick', 'sortiert')).toBe(c('selection', 'sortiert'));
    for (const n of RACE_SIZES) expect(last(curveFor('merge', 'zufall', 'letztes', n)).n).toBe(Math.max(64, n));
  });
  it('Rennen: Der Langsamste ist genau am Ende fertig', () => {
    expect(raceShare(500, 500, 1000)).toBe(1);
    expect(raceShare(500, 500, 400)).toBeCloseTo(0.4);
    expect(raceShare(50, 500, 100)).toBe(1);
    expect(raceShare(0, 500, 0)).toBe(1);
  });
});

describe('Form des Baums', () => {
  it('Jeder Wert ist genau einmal Pivot oder allein; Teile liegen in ihrem Oberteil', () => {
    for (const kind of INPUT_KINDS)
      for (const r of PIVOT_RULES) {
        const s = quickShape(makeInput(kind, 31), r);
        expect(s.segs.map((x) => x.pivot).sort(up)).toEqual(Array.from({ length: 31 }, (_, i) => i));
        const by = new Map(s.segs.map((x) => [x.id, x]));
        for (const x of s.segs) {
          if (x.parent < 0) continue;
          const p = by.get(x.parent)!;
          expect(x.depth).toBe(p.depth + 1);
          expect(x.hi < p.pivot || x.lo > p.pivot).toBe(true);
        }
        expect(Math.max(...s.segs.map((x) => x.depth)) + 1).toBe(s.depth);
      }
  });
});

describe('Selbst machen', () => {
  it('Mischen: richtige Züge ergeben die sortierte Liste', () => {
    for (let seed = 1; seed <= 40; seed++) {
      const n = 4 + (seed % 7);
      const t = makeMergeTask(n, seed);
      expect(t.a.length + t.b.length).toBe(n);
      let moves = '';
      for (let p = playMerge(t, ''); !p.done; p = playMerge(t, moves)) moves += nextSide(t, p.i, p.k)!;
      const p = playMerge(t, moves);
      expect(p.out).toEqual(sorted([...t.a, ...t.b]));
      expect(p.cmp).toBeLessThanOrEqual(n - 1);
      expect(nextSide(t, p.i, p.k)).toBeNull();
      expect(playMerge(t, `${moves}LLRR`)).toEqual(p);
      const wrong = moves[0] === 'L' ? 'R' : 'L';
      expect(playMerge(t, wrong + moves).out).toEqual([]);
    }
  });
  it('Zerlegen: links nur kleinere, rechts die anderen, Pivot dazwischen', () => {
    for (let seed = 1; seed <= 40; seed++) {
      const n = 4 + (seed % 7);
      const t = makeSplitTask(n, seed);
      expect(t.cards).toHaveLength(n - 1);
      expect(t.cards).not.toContain(t.pivot);
      let moves = '';
      for (let i = 0; i < n - 1; i++) moves += splitSide(t, i)!;
      const p = playSplit(t, moves);
      expect(p.done).toBe(true);
      expect(p.left.every((x) => x < t.pivot) && p.right.every((x) => x > t.pivot)).toBe(true);
      expect(p.left.length).toBeGreaterThan(0);
      expect(p.right.length).toBeGreaterThan(0);
      expect(playSplit(t, 'xyz').at).toBe(0);
    }
  });
});
