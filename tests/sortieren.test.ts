/**
 * Tests der Simulation „Sortierverfahren im Vergleich“ (src/simulations/informatik/sortieren).
 *
 * Geprüft werden die festen Prüfwerte aus dem Steckbrief (von Hand gerechnet),
 * die Eigenschaften (Ergebnis sortiert und eine Umordnung der Eingabe, letzter
 * Schritt „alle fertig“), Randfälle (leer, ein Element, gleiche Werte, größte
 * Eingabe), die Zähler gegen unabhängige Referenzfunktionen, Stabilität, die
 * Aufgaben, die Beispiele und die Texte.
 */
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { defaultValues, sanitize } from '../src/sim-core';
import sim from '../src/simulations/informatik/sortieren';
import {
  ALGOS,
  CODE,
  COST_KINDS,
  INPUT_KINDS,
  LINES,
  MAX_N,
  RANDOM_RUNS,
  clampN,
  comparisonsFormula,
  cost,
  costCurve,
  counterNames,
  inversions,
  isSorted,
  makeInput,
  minSwaps,
  moves,
  pairs,
  placements,
  runSort,
  stepAtTick,
  stepTicks,
  totalTicks,
  type Algo,
  type InputKind,
} from '../src/simulations/informatik/sortieren/model';
import { STRINGS } from '../src/simulations/informatik/sortieren/strings';
import { TASK_COUNT, checkTask, makeTask } from '../src/simulations/informatik/sortieren/tasks';
import { mergePointers, narrowIndent, tagLetter } from '../src/simulations/informatik/sortieren/common';
import { niceStep } from '../src/simulations/informatik/sortieren/scene-cost';
import { makeRacer, raceLength, seekRace } from '../src/simulations/informatik/sortieren/scene-race';

const ALL: Algo[] = [...ALGOS];
const sizes = Array.from({ length: MAX_N + 1 }, (_, i) => i);

/* ---------------------------------------------------------------- */
/* Unabhängige Referenzfunktionen (bewusst einfach, ohne Aufzeichnung) */
/* ---------------------------------------------------------------- */

interface Count {
  cmp: number;
  mov: number;
  out: number[];
}

function refBubble(input: number[], stop: boolean): Count {
  const f = [...input];
  let cmp = 0;
  let mov = 0;
  for (let i = 0; i < f.length - 1; i++) {
    let swapped = false;
    for (let j = 0; j < f.length - 1 - i; j++) {
      cmp++;
      if (f[j]! > f[j + 1]!) {
        [f[j], f[j + 1]] = [f[j + 1]!, f[j]!];
        mov++;
        swapped = true;
      }
    }
    if (stop && !swapped) break;
  }
  return { cmp, mov, out: f };
}

function refSelection(input: number[]): Count {
  const f = [...input];
  let cmp = 0;
  let mov = 0;
  for (let i = 0; i < f.length - 1; i++) {
    let m = i;
    for (let j = i + 1; j < f.length; j++) {
      cmp++;
      if (f[j]! < f[m]!) m = j;
    }
    if (m !== i) {
      [f[i], f[m]] = [f[m]!, f[i]!];
      mov++;
    }
  }
  return { cmp, mov, out: f };
}

function refInsertion(input: number[]): Count {
  const f = [...input];
  let cmp = 0;
  let mov = 0;
  for (let i = 1; i < f.length; i++) {
    const x = f[i]!;
    let j = i - 1;
    while (j >= 0) {
      cmp++;
      if (!(f[j]! > x)) break;
      f[j + 1] = f[j]!;
      mov++;
      j--;
    }
    f[j + 1] = x;
  }
  return { cmp, mov, out: f };
}

function ref(algo: Algo, input: number[]): Count {
  return algo === 'bubble' ? refBubble(input, false) : algo === 'bubblestop' ? refBubble(input, true) : algo === 'selection' ? refSelection(input) : refInsertion(input);
}

const sortedCopy = (a: readonly number[]) => [...a].sort((x, y) => x - y);

/* ---------------------------------------------------------------- */
/* Pflicht-Prüfwerte                                                 */
/* ---------------------------------------------------------------- */

describe('Prüfwerte von Hand gerechnet', () => {
  it('Bubble Sort ohne Abbruch, 5 Elemente umgekehrt: 10 Vergleiche, 10 Vertauschungen', () => {
    const r = runSort('bubble', [5, 4, 3, 2, 1]);
    expect(r.counters).toEqual({ comparisons: 10, swaps: 10 });
    expect(r.result).toEqual([1, 2, 3, 4, 5]);
  });

  it('Bubble Sort ohne Abbruch, 5 Elemente sortiert: trotzdem 10 Vergleiche, 0 Vertauschungen', () => {
    expect(runSort('bubble', [1, 2, 3, 4, 5]).counters).toEqual({ comparisons: 10, swaps: 0 });
  });

  it('Bubble Sort mit Abbruch, 5 Elemente sortiert: 4 Vergleiche, 0 Vertauschungen', () => {
    expect(runSort('bubblestop', [1, 2, 3, 4, 5]).counters).toEqual({ comparisons: 4, swaps: 0 });
  });

  it('Bubble Sort mit Abbruch, umgekehrt: kein Vorteil, 10 Vergleiche', () => {
    expect(runSort('bubblestop', [5, 4, 3, 2, 1]).counters).toEqual({ comparisons: 10, swaps: 10 });
  });

  it('Selection Sort, 5 Elemente: immer 10 Vergleiche', () => {
    for (const input of [[5, 4, 3, 2, 1], [1, 2, 3, 4, 5], [3, 1, 4, 5, 2], [2, 2, 2, 2, 2], [4, 2, 5, 1, 3]]) {
      expect(runSort('selection', input).counters.comparisons, JSON.stringify(input)).toBe(10);
    }
  });

  it('Selection Sort, umgekehrt: nur 2 Vertauschungen (5 mit 1, 4 mit 2)', () => {
    expect(runSort('selection', [5, 4, 3, 2, 1]).counters).toEqual({ comparisons: 10, swaps: 2 });
  });

  it('Insertion Sort, 5 Elemente umgekehrt: 10 Vergleiche, 10 Verschiebungen', () => {
    expect(runSort('insertion', [5, 4, 3, 2, 1]).counters).toEqual({ comparisons: 10, shifts: 10 });
  });

  it('Insertion Sort, 5 Elemente sortiert: 4 Vergleiche, 0 Verschiebungen', () => {
    expect(runSort('insertion', [1, 2, 3, 4, 5]).counters).toEqual({ comparisons: 4, shifts: 0 });
  });

  it('Reihung 4, 2, 5, 1, 3: Bubble Sort 10 Vergleiche und 6 Vertauschungen (= 6 Fehlstände)', () => {
    const input = [4, 2, 5, 1, 3];
    expect(inversions(input)).toBe(6);
    expect(runSort('bubble', input).counters).toEqual({ comparisons: 10, swaps: 6 });
    expect(runSort('selection', input).counters).toEqual({ comparisons: 10, swaps: 2 });
    expect(runSort('insertion', input).counters).toEqual({ comparisons: 8, shifts: 6 });
  });

  it('Reihung 4, 2, 5, 1, 3: Zustände nach jedem Durchlauf (Bubble Sort)', () => {
    const r = runSort('bubble', [4, 2, 5, 1, 3]);
    expect(r.passes).toEqual([
      [2, 4, 1, 3, 5],
      [2, 1, 3, 4, 5],
      [1, 2, 3, 4, 5],
      [1, 2, 3, 4, 5],
    ]);
  });

  it('Reihung 4, 2, 5, 1, 3: Zustände nach jedem Durchlauf (Auswahl und Einfügen)', () => {
    expect(runSort('selection', [4, 2, 5, 1, 3]).passes).toEqual([
      [1, 2, 5, 4, 3],
      [1, 2, 5, 4, 3],
      [1, 2, 3, 4, 5],
      [1, 2, 3, 4, 5],
    ]);
    expect(runSort('insertion', [4, 2, 5, 1, 3]).passes).toEqual([
      [2, 4, 5, 1, 3],
      [2, 4, 5, 1, 3],
      [1, 2, 4, 5, 3],
      [1, 2, 3, 4, 5],
    ]);
  });

  it('größte Eingabe umgekehrt: 32 Elemente, 496 Vergleiche', () => {
    expect(runSort('bubble', makeInput('reversed', 32)).counters.comparisons).toBe(496);
    expect(runSort('selection', makeInput('reversed', 32)).counters.comparisons).toBe(496);
    expect(runSort('insertion', makeInput('reversed', 32)).counters).toEqual({ comparisons: 496, shifts: 496 });
    expect(pairs(32)).toBe(496);
    expect(pairs(8)).toBe(28);
    expect(pairs(16)).toBe(120);
  });

  it('Verdopplung von n ergibt etwa das Vierfache (28, 120, 496)', () => {
    const c = [8, 16, 32].map((n) => runSort('bubble', makeInput('random', n, 1)).counters.comparisons!);
    expect(c).toEqual([28, 120, 496]);
    expect(c[1]! / c[0]!).toBeGreaterThan(4);
    expect(c[2]! / c[1]!).toBeGreaterThan(4);
  });

  it('Reihung 5, 1, 3, 2, 4 (Zufallsreihe 1 mit 5 Elementen): Werte aus dem Lernmaterial', () => {
    const input = makeInput('random', 5, 1);
    expect(input).toEqual([5, 1, 3, 2, 4]);
    expect(runSort('bubble', input).passes[0]).toEqual([1, 3, 2, 4, 5]);
    expect(runSort('bubble', input).counters).toEqual({ comparisons: 10, swaps: 5 });
    expect(runSort('selection', input).counters).toEqual({ comparisons: 10, swaps: 3 });
    expect(runSort('insertion', input).counters).toEqual({ comparisons: 8, shifts: 5 });
  });

  it('Aufgaben im Lernmaterial: Zufallsreihe 4 mit 6 und Zufallsreihe 1 mit 8 Elementen', () => {
    const a = makeInput('random', 6, 4);
    expect(a).toEqual([3, 2, 5, 6, 4, 1]);
    expect(minSwaps(a)).toBe(4);
    expect(inversions(a)).toBe(8);
    const b = makeInput('random', 8, 1);
    expect(b).toEqual([5, 7, 8, 6, 4, 1, 3, 2]);
    expect(inversions(b)).toBe(22);
    expect(runSort('selection', b).counters.swaps).toBe(6);
    expect(runSort('bubble', b).counters.swaps).toBe(22);
    expect(runSort('insertion', b).counters.shifts).toBe(22);
  });

  it('Wettlauf auf 16 Zufallselementen: 182, 134 und 135 Takte', () => {
    const input = makeInput('random', 16, 1);
    expect(totalTicks(runSort('bubble', input))).toBe(182);
    expect(totalTicks(runSort('selection', input))).toBe(134);
    expect(totalTicks(runSort('insertion', input))).toBe(135);
  });

  it('fast sortiert, 16 Elemente (Zufallsreihe 1): 120, 29, 120 und 17 Vergleiche', () => {
    const input = makeInput('nearly', 16, 1);
    expect(runSort('bubble', input).counters.comparisons).toBe(120);
    expect(runSort('bubblestop', input).counters.comparisons).toBe(29);
    expect(runSort('selection', input).counters.comparisons).toBe(120);
    expect(runSort('insertion', input).counters.comparisons).toBe(17);
  });
});

/* ---------------------------------------------------------------- */
/* Eigenschaften                                                     */
/* ---------------------------------------------------------------- */

describe('Eigenschaften aller Verfahren', () => {
  for (const algo of ALL) {
    it(`${algo}: Ergebnis sortiert und Umordnung der Eingabe, alle Eingabearten und Größen`, () => {
      for (const kind of INPUT_KINDS) {
        for (const n of sizes) {
          for (const seed of [1, 2, 3]) {
            const input = makeInput(kind, n, seed);
            const r = runSort(algo, input);
            expect(isSorted(r.result), `${kind} n=${n} seed=${seed}`).toBe(true);
            expect(sortedCopy(r.result)).toEqual(sortedCopy(input));
            expect(r.result).toEqual(sortedCopy(input));
          }
        }
      }
    });

    it(`${algo}: Eingabe bleibt unverändert, Ergebnis ist eine eigene Kopie`, () => {
      const input = [3, 1, 2];
      const copy = [...input];
      const r = runSort(algo, input);
      expect(input).toEqual(copy);
      expect(r.input).toEqual(copy);
      expect(r.input).not.toBe(input);
    });

    it(`${algo}: letzter Schritt zeigt alle Elemente als fertig, ohne Zeiger`, () => {
      for (const kind of INPUT_KINDS) {
        for (const n of [2, 3, 5, 8, 13, 32]) {
          const r = runSort(algo, makeInput(kind, n, 2));
          const last = r.steps[r.steps.length - 1]!;
          expect(last.state.roles.every((x) => x === 'done'), `${kind} n=${n}`).toBe(true);
          expect(last.state.values).toEqual(r.result);
          expect(last.counters).toEqual(r.counters);
        }
      }
    });

    it(`${algo}: Zähler im Schritt steigen nie und enden bei den Gesamtzählern`, () => {
      const r = runSort(algo, makeInput('random', 12, 5));
      const names = counterNames(algo);
      for (let k = 1; k < r.steps.length; k++) {
        for (const name of names) expect(r.steps[k]!.counters[name]!).toBeGreaterThanOrEqual(r.steps[k - 1]!.counters[name]!);
      }
      expect(r.steps[0]!.counters[names[0]]).toBe(0);
      expect(r.steps[0]!.counters[names[1]]).toBe(0);
    });

    it(`${algo}: Zähler stimmen mit der unabhängigen Referenz überein`, () => {
      for (const kind of INPUT_KINDS) {
        for (const n of sizes) {
          for (const seed of [1, 4]) {
            const input = makeInput(kind, n, seed);
            const r = runSort(algo, input);
            const e = ref(algo, input);
            expect(r.counters.comparisons, `${kind} n=${n}`).toBe(e.cmp);
            expect(moves(r.counters), `${kind} n=${n}`).toBe(e.mov);
            expect(r.result).toEqual(e.out);
          }
        }
      }
    });

    it(`${algo}: schneller Lauf (lite) zählt dasselbe wie der aufgezeichnete`, () => {
      for (const kind of INPUT_KINDS) {
        const input = makeInput(kind, 20, 3);
        const full = runSort(algo, input);
        const lite = runSort(algo, input, { lite: true });
        expect(lite.counters).toEqual(full.counters);
        expect(lite.steps).toHaveLength(0);
        expect(lite.result).toEqual(full.result);
      }
    });

    it(`${algo}: Code-Zeilen der Schritte liegen im Code, Texte in beiden Sprachen, Zeiger im Feld`, () => {
      const lines = CODE[algo].length;
      for (const kind of ['random', 'reversed', 'duplicates'] as const) {
        const r = runSort(algo, makeInput(kind, 9, 2));
        for (const s of r.steps) {
          expect(s.line).toBeGreaterThanOrEqual(0);
          expect(s.line).toBeLessThanOrEqual(lines);
          expect(s.text.de.length).toBeGreaterThan(5);
          expect(s.text.en.length).toBeGreaterThan(5);
          expect(s.text.de).not.toMatch(/undefined|NaN/);
          expect(s.text.en).not.toMatch(/undefined|NaN/);
          expect(s.state.values).toHaveLength(9);
          expect(s.state.roles).toHaveLength(9);
          expect(s.state.ids).toHaveLength(9);
          for (const p of s.state.ptrs) {
            expect(p.index).toBeGreaterThanOrEqual(0);
            expect(p.index).toBeLessThan(9);
          }
          expect(s.state.sorted).toBeGreaterThanOrEqual(0);
          expect(s.state.sorted).toBeLessThanOrEqual(9);
        }
      }
    });

    it(`${algo}: erster Schritt zeigt die Eingabe, noch nichts gezählt`, () => {
      const input = makeInput('random', 7, 6);
      const r = runSort(algo, input);
      expect(r.steps[0]!.state.values).toEqual(input);
      expect(r.steps[0]!.line).toBe(0);
    });

    it(`${algo}: Zustände sind eigene Kopien (kein gemeinsames Feld)`, () => {
      const r = runSort(algo, makeInput('reversed', 6));
      const a = r.steps[0]!.state.values;
      const b = r.steps[r.steps.length - 1]!.state.values;
      expect(a).not.toBe(b);
      expect(a).toEqual([6, 5, 4, 3, 2, 1]);
      expect(b).toEqual([1, 2, 3, 4, 5, 6]);
    });
  }

  it('Vertauschungen des Bubble Sort und Verschiebungen des Einfügens sind genau die Fehlstände', () => {
    for (const kind of INPUT_KINDS) {
      for (const n of [5, 11, 24]) {
        const input = makeInput(kind, n, 3);
        const inv = inversions(input);
        expect(runSort('bubble', input).counters.swaps, `${kind} ${n}`).toBe(inv);
        expect(runSort('bubblestop', input).counters.swaps).toBe(inv);
        expect(runSort('insertion', input).counters.shifts).toBe(inv);
      }
    }
  });

  it('Auswahl tauscht höchstens n − 1 mal, bei gleichen Werten und sortierter Eingabe nie', () => {
    for (const kind of INPUT_KINDS) {
      for (const n of [2, 6, 20, 32]) {
        const sw = runSort('selection', makeInput(kind, n, 2)).counters.swaps!;
        expect(sw).toBeLessThanOrEqual(Math.max(0, n - 1));
      }
    }
    expect(runSort('selection', makeInput('sorted', 20)).counters.swaps).toBe(0);
    expect(runSort('selection', [3, 3, 3, 3]).counters.swaps).toBe(0);
  });

  it('Auswahl: Vergleichszahl hängt nur von n ab', () => {
    for (const n of sizes) {
      for (const kind of INPUT_KINDS) {
        expect(runSort('selection', makeInput(kind, n, 2)).counters.comparisons).toBe(pairs(n));
      }
    }
  });

  it('Bubble Sort ohne Abbruch: Vergleichszahl hängt nur von n ab', () => {
    for (const n of sizes) {
      for (const kind of INPUT_KINDS) {
        expect(runSort('bubble', makeInput(kind, n, 2)).counters.comparisons).toBe(pairs(n));
      }
    }
  });

  it('Formel für sortierte und umgekehrte Eingabe stimmt für alle n und Verfahren', () => {
    for (const algo of ALL) {
      for (const n of sizes) {
        expect(runSort(algo, makeInput('sorted', n)).counters.comparisons, `${algo} sorted ${n}`).toBe(comparisonsFormula(algo, 'sorted', n));
        expect(runSort(algo, makeInput('reversed', n)).counters.comparisons, `${algo} reversed ${n}`).toBe(comparisonsFormula(algo, 'reversed', n));
      }
    }
  });

  it('Insertion Sort: Vergleiche = Verschiebungen + n − 1 − (Zahl der bis ganz nach links gewanderten Elemente)', () => {
    for (const kind of INPUT_KINDS) {
      const input = makeInput(kind, 15, 3);
      const r = runSort('insertion', input);
      let toFront = 0;
      const f = [...input];
      for (let i = 1; i < f.length; i++) {
        const x = f[i]!;
        let j = i - 1;
        while (j >= 0 && f[j]! > x) {
          f[j + 1] = f[j]!;
          j--;
        }
        f[j + 1] = x;
        if (j < 0) toFront++;
      }
      expect(r.counters.comparisons).toBe(r.counters.shifts! + (input.length - 1) - toFront);
    }
  });

  it('Bubble Sort mit Abbruch braucht nie mehr Vergleiche als ohne, und ist bei umgekehrter Eingabe gleich', () => {
    for (const kind of INPUT_KINDS) {
      for (const n of [2, 5, 9, 17, 32]) {
        const input = makeInput(kind, n, 2);
        const a = runSort('bubble', input).counters.comparisons!;
        const b = runSort('bubblestop', input).counters.comparisons!;
        expect(b).toBeLessThanOrEqual(a);
        expect(runSort('bubble', input).counters.swaps).toBe(runSort('bubblestop', input).counters.swaps);
      }
    }
    expect(runSort('bubblestop', makeInput('reversed', 12)).counters.comparisons).toBe(pairs(12));
  });

  it('Bubble Sort mit Abbruch: Reihung mit dem Kleinsten ganz hinten bekommt keinen Vorteil', () => {
    const input = [2, 3, 4, 5, 6, 7, 8, 1];
    expect(runSort('bubblestop', input).counters.comparisons).toBe(28);
    expect(runSort('bubble', input).counters.comparisons).toBe(28);
  });

  it('Bubble Sort ohne Abbruch zeigt keinen Merker, mit Abbruch zeigt er swapped in den Variablen', () => {
    const plain = runSort('bubble', [2, 1, 3]);
    const stop = runSort('bubblestop', [2, 1, 3]);
    expect(plain.steps.some((s) => s.state.vars.some(([k]) => k === 'swapped'))).toBe(false);
    expect(stop.steps.some((s) => s.state.vars.some(([k]) => k === 'swapped'))).toBe(true);
  });

  it('Rollen: Vergleichsschritte markieren genau zwei Elemente als verglichen (Bubble) bzw. eines (Auswahl, Einfügen)', () => {
    const b = runSort('bubble', [3, 1, 2]);
    const cmpStep = b.steps.find((s) => s.line === LINES.bubble.compare)!;
    expect(cmpStep.state.roles.filter((r) => r === 'compare')).toHaveLength(2);
    const sw = b.steps.find((s) => s.line === LINES.bubble.swap)!;
    expect(sw.state.roles.filter((r) => r === 'swap')).toHaveLength(2);
    const i = runSort('insertion', [3, 1, 2]);
    expect(i.steps.find((s) => s.line === LINES.insertion.compare && s.state.roles.includes('compare'))!.state.roles.filter((r) => r === 'compare')).toHaveLength(1);
  });

  it('Einfügen: der sortierte Teil wächst, und der Kasten endet im Feld', () => {
    const r = runSort('insertion', makeInput('random', 8, 2));
    const sorted = r.steps.map((s) => s.state.sorted).filter((x) => x > 0);
    expect(Math.max(...sorted)).toBe(8);
    expect(Math.min(...sorted)).toBe(1);
    const others = runSort('bubble', makeInput('random', 8, 2)).steps.every((s) => s.state.sorted === 0);
    expect(others).toBe(true);
  });

  it('Einfügen: während des Verschiebens erscheint der verschobene Wert doppelt (ehrlicher Speicherstand)', () => {
    const r = runSort('insertion', [3, 1, 2]);
    const shifting = r.steps.find((s) => s.line === LINES.insertion.shift)!;
    expect(shifting.state.values).toEqual([3, 3, 2]);
    const placed = r.steps.find((s) => s.line === LINES.insertion.place)!;
    expect(placed.state.values).toEqual([1, 3, 2]);
  });
});

/* ---------------------------------------------------------------- */
/* Randfälle                                                         */
/* ---------------------------------------------------------------- */

describe('Randfälle', () => {
  for (const algo of ALL) {
    it(`${algo}: leere Eingabe`, () => {
      const r = runSort(algo, []);
      expect(r.result).toEqual([]);
      expect(r.steps).toHaveLength(1);
      expect(r.counters.comparisons).toBe(0);
      expect(moves(r.counters)).toBe(0);
      expect(r.steps[0]!.text.de).toMatch(/leer/);
      expect(r.steps[0]!.text.en).toMatch(/empty/);
    });

    it(`${algo}: ein Element`, () => {
      const r = runSort(algo, [7]);
      expect(r.result).toEqual([7]);
      expect(r.steps).toHaveLength(1);
      expect(r.steps[0]!.state.roles).toEqual(['done']);
      expect(r.counters.comparisons).toBe(0);
    });

    it(`${algo}: zwei Elemente in beiden Reihenfolgen`, () => {
      expect(runSort(algo, [2, 1]).result).toEqual([1, 2]);
      expect(runSort(algo, [1, 2]).result).toEqual([1, 2]);
      expect(runSort(algo, [2, 1]).counters.comparisons).toBe(1);
      expect(moves(runSort(algo, [2, 1]).counters)).toBe(1);
      expect(moves(runSort(algo, [1, 2]).counters)).toBe(0);
    });

    it(`${algo}: lauter gleiche Werte werden nie bewegt`, () => {
      const r = runSort(algo, [4, 4, 4, 4, 4, 4]);
      expect(moves(r.counters)).toBe(0);
      expect(r.result).toEqual([4, 4, 4, 4, 4, 4]);
      expect(r.resultIds).toEqual([0, 1, 2, 3, 4, 5]);
    });

    it(`${algo}: größte Eingabe (32 Elemente) bleibt unter der Schrittgrenze`, () => {
      const r = runSort(algo, makeInput('reversed', MAX_N));
      expect(r.truncated).toBe(false);
      expect(r.steps.length).toBeLessThan(5000);
      expect(r.result).toEqual(sortedCopy(r.input));
    });

    it(`${algo}: negative Zahlen und Null werden richtig sortiert`, () => {
      expect(runSort(algo, [0, -3, 5, -3, 2]).result).toEqual([-3, -3, 0, 2, 5]);
    });
  }

  it('clampN begrenzt auf 0 … 32', () => {
    expect(clampN(-4)).toBe(0);
    expect(clampN(5.4)).toBe(5);
    expect(clampN(99)).toBe(MAX_N);
    expect(clampN(Number.NaN)).toBe(0);
  });

  it('makeInput kennt keine zu großen und keine negativen Längen', () => {
    for (const kind of INPUT_KINDS) {
      expect(makeInput(kind, 100)).toHaveLength(MAX_N);
      expect(makeInput(kind, -3)).toHaveLength(0);
      expect(makeInput(kind, 0)).toEqual([]);
    }
  });
});

/* ---------------------------------------------------------------- */
/* Stabilität                                                        */
/* ---------------------------------------------------------------- */

describe('Stabilität (gleiche Werte, strikte Vergleiche)', () => {
  /** Wert · 10 + Herkunft; verglichen wird nur der Wert. */
  const tagged = (values: number[]) => values.map((v, i) => v * 100 + i);
  const key = (x: number) => Math.floor(x / 100);
  const isStable = (out: number[]) => out.every((x, i) => i === 0 || key(out[i - 1]!) !== key(x) || out[i - 1]! % 100 < x % 100);

  it('2a, 2b, 1: Auswahl macht daraus 1, 2b, 2a – nicht stabil', () => {
    const r = runSort('selection', tagged([2, 2, 1]), { key });
    expect(r.result).toEqual([102, 201, 200]);
    expect(isStable(r.result)).toBe(false);
  });

  it('2a, 2b, 1: Bubble Sort und Einfügen liefern 1, 2a, 2b – stabil', () => {
    for (const algo of ['bubble', 'bubblestop', 'insertion'] as const) {
      const r = runSort(algo, tagged([2, 2, 1]), { key });
      expect(r.result, algo).toEqual([102, 200, 201]);
      expect(isStable(r.result)).toBe(true);
    }
  });

  it('Bubble Sort und Einfügen sind auf vielen Eingaben mit gleichen Werten stabil', () => {
    for (const algo of ['bubble', 'bubblestop', 'insertion'] as const) {
      for (let seed = 1; seed <= 30; seed++) {
        const values = makeInput('duplicates', 14, seed);
        const r = runSort(algo, tagged(values), { key });
        expect(isStable(r.result), `${algo} seed=${seed}`).toBe(true);
      }
    }
  });

  it('Auswahl ist auf mindestens einer Eingabe mit gleichen Werten nicht stabil', () => {
    const unstable = Array.from({ length: 30 }, (_, i) => i + 1).filter((seed) => !isStable(runSort('selection', tagged(makeInput('duplicates', 14, seed)), { key }).result));
    expect(unstable.length).toBeGreaterThan(0);
  });

  it('die Herkunftsnummern im Zustand (ids) folgen den Elementen durch alle Schritte', () => {
    for (const algo of ALL) {
      const input = makeInput('duplicates', 9, 4);
      const r = runSort(algo, input);
      const last = r.steps[r.steps.length - 1]!.state;
      expect([...last.ids].sort((a, b) => a - b)).toEqual(input.map((_, i) => i));
      last.ids.forEach((id, i) => expect(input[id]).toBe(last.values[i]));
    }
  });

  it('das Beispiel „Gleiche Werte“ (7 Elemente, Zufallsreihe 7) zeigt die Instabilität der Auswahl, nicht die der anderen', () => {
    const input = makeInput('duplicates', 7, 7);
    expect(input).toEqual([2, 2, 1, 3, 3, 1, 1]);
    const stable = (ids: number[], vals: number[]) => ids.every((id, i) => i === 0 || vals[i] !== vals[i - 1] || ids[i - 1]! < id);
    const sel = runSort('selection', input);
    expect(stable(sel.resultIds, sel.result)).toBe(false);
    for (const algo of ['bubble', 'bubblestop', 'insertion'] as const) {
      const r = runSort(algo, input);
      expect(stable(r.resultIds, r.result), algo).toBe(true);
    }
  });
});

/* ---------------------------------------------------------------- */
/* Eingaben                                                          */
/* ---------------------------------------------------------------- */

describe('Eingaben', () => {
  it('sortiert und umgekehrt sind genau 1 … n bzw. n … 1', () => {
    expect(makeInput('sorted', 5)).toEqual([1, 2, 3, 4, 5]);
    expect(makeInput('reversed', 5)).toEqual([5, 4, 3, 2, 1]);
  });

  it('zufällig, fast sortiert und umgekehrt sind Umordnungen von 1 … n', () => {
    for (const kind of ['random', 'nearly', 'reversed', 'sorted'] as const) {
      for (const n of sizes) {
        expect(sortedCopy(makeInput(kind, n, 3)), `${kind} ${n}`).toEqual(Array.from({ length: n }, (_, i) => i + 1));
      }
    }
  });

  it('gleicher Seed ergibt dieselbe Eingabe, verschiedene Seeds meist verschiedene', () => {
    expect(makeInput('random', 12, 5)).toEqual(makeInput('random', 12, 5));
    const seen = new Set(Array.from({ length: 20 }, (_, i) => JSON.stringify(makeInput('random', 12, i + 1))));
    expect(seen.size).toBeGreaterThan(15);
    expect(makeInput('duplicates', 12, 9)).toEqual(makeInput('duplicates', 12, 9));
  });

  it('zufällig ist ab 3 Elementen nie schon sortiert', () => {
    for (let n = 3; n <= MAX_N; n++) for (let seed = 1; seed <= 20; seed++) expect(isSorted(makeInput('random', n, seed)), `${n}/${seed}`).toBe(false);
  });

  it('fast sortiert: wenige Fehlstände, aber nicht sortiert', () => {
    for (let n = 2; n <= MAX_N; n++) {
      const a = makeInput('nearly', n, 2);
      expect(isSorted(a)).toBe(false);
      expect(inversions(a)).toBeLessThanOrEqual(Math.ceil(n / 8));
      expect(inversions(a)).toBeGreaterThanOrEqual(1);
    }
  });

  it('viele gleiche: ab 3 Elementen kommt ein Wert mehrfach vor, Werte liegen in 1 … ⌈n/3⌉', () => {
    for (let n = 3; n <= MAX_N; n++) {
      const a = makeInput('duplicates', n, 3);
      expect(new Set(a).size).toBeLessThan(n);
      expect(Math.max(...a)).toBeLessThanOrEqual(Math.max(2, Math.ceil(n / 3)));
      expect(Math.min(...a)).toBeGreaterThanOrEqual(1);
    }
  });

  it('Fehlstände und Mindestzahl der Vertauschungen für kleine Fälle', () => {
    expect(inversions([1, 2, 3])).toBe(0);
    expect(inversions([3, 2, 1])).toBe(3);
    expect(inversions([2, 1, 3, 5, 4])).toBe(2);
    expect(minSwaps([1, 2, 3])).toBe(0);
    expect(minSwaps([2, 1, 3])).toBe(1);
    expect(minSwaps([2, 3, 1])).toBe(2);
    expect(minSwaps([5, 4, 3, 2, 1])).toBe(2);
    expect(minSwaps([4, 3, 2, 1])).toBe(2);
  });

  it('minSwaps ist nie größer als das, was die Auswahl tauscht (für Reihen ohne gleiche Werte)', () => {
    for (let seed = 1; seed <= 20; seed++) {
      const a = makeInput('random', 10, seed);
      expect(minSwaps(a)).toBeLessThanOrEqual(runSort('selection', a).counters.swaps!);
      expect(minSwaps(a)).toBeLessThanOrEqual(inversions(a));
    }
  });

  it('Auswahl tauscht bei Reihen ohne gleiche Werte höchstens so oft, wie es n − 1 erlaubt, und mindestens minSwaps', () => {
    for (let seed = 1; seed <= 20; seed++) {
      const a = makeInput('random', 12, seed);
      expect(runSort('selection', a).counters.swaps!).toBeGreaterThanOrEqual(minSwaps(a));
    }
  });
});

/* ---------------------------------------------------------------- */
/* Aufwand und Wettlauf                                              */
/* ---------------------------------------------------------------- */

describe('Aufwand und Wettlauf', () => {
  it('Kurven reichen von n = 2 bis 32', () => {
    const c = costCurve('bubble', 'reversed', 'comparisons');
    expect(c).toHaveLength(31);
    expect(c[0]).toEqual({ n: 2, v: 1 });
    expect(c[30]).toEqual({ n: 32, v: 496 });
  });

  it('Auswahl: die drei Kurven fallen für Vergleiche zusammen', () => {
    for (let n = 2; n <= MAX_N; n++) {
      const [a, b, c] = COST_KINDS.map((k) => cost('selection', k, n, 'comparisons'));
      expect(a).toBe(pairs(n));
      expect(b).toBe(pairs(n));
      expect(c).toBe(pairs(n));
    }
  });

  it('Einfügen: günstig n − 1, ungünstig n(n−1)/2, zufällig dazwischen, etwa die Hälfte', () => {
    for (const n of [4, 8, 16, 32]) {
      const best = cost('insertion', 'sorted', n, 'comparisons');
      const avg = cost('insertion', 'random', n, 'comparisons');
      const worst = cost('insertion', 'reversed', n, 'comparisons');
      expect(best).toBe(n - 1);
      expect(worst).toBe(pairs(n));
      expect(avg).toBeGreaterThan(best);
      expect(avg).toBeLessThan(worst);
    }
    const avg32 = cost('insertion', 'random', 32, 'comparisons');
    expect(avg32 / 496).toBeGreaterThan(0.45);
    expect(avg32 / 496).toBeLessThan(0.65);
  });

  it('Mittel der Zufallsreihen = Mittelwert über feste Seeds 1 … 20', () => {
    let sum = 0;
    for (let s = 1; s <= RANDOM_RUNS; s++) sum += runSort('bubble', makeInput('random', 10, s)).counters.swaps!;
    expect(cost('bubble', 'random', 10, 'moves')).toBeCloseTo(sum / RANDOM_RUNS, 10);
  });

  it('Bewegungen: Auswahl höchstens n − 1, Bubble Sort umgekehrt n(n−1)/2', () => {
    for (let n = 2; n <= MAX_N; n++) {
      expect(cost('selection', 'reversed', n, 'moves')).toBeLessThanOrEqual(n - 1);
      expect(cost('bubble', 'reversed', n, 'moves')).toBe(pairs(n));
      expect(cost('bubble', 'sorted', n, 'moves')).toBe(0);
    }
  });

  it('Takte: monoton, enden bei Vergleiche + Bewegungen, Bubble Sort 5 umgekehrt 20, Auswahl 12', () => {
    for (const algo of ALL) {
      const r = runSort(algo, makeInput('random', 10, 2));
      const t = stepTicks(r);
      for (let k = 1; k < t.length; k++) expect(t[k]!).toBeGreaterThanOrEqual(t[k - 1]!);
      expect(t[0]).toBe(0);
      expect(t[t.length - 1]).toBe(totalTicks(r));
    }
    expect(totalTicks(runSort('bubble', [5, 4, 3, 2, 1]))).toBe(20);
    expect(totalTicks(runSort('selection', [5, 4, 3, 2, 1]))).toBe(12);
    expect(totalTicks(runSort('insertion', [5, 4, 3, 2, 1]))).toBe(20);
  });

  it('stepAtTick findet den letzten erreichten Schritt', () => {
    const r = runSort('bubble', [3, 2, 1]);
    const t = stepTicks(r);
    expect(stepAtTick(t, 0)).toBe(t.lastIndexOf(0));
    expect(stepAtTick(t, 1e9)).toBe(t.length - 1);
    for (let tick = 0; tick <= totalTicks(r); tick++) {
      const k = stepAtTick(t, tick);
      expect(t[k]!).toBeLessThanOrEqual(tick);
      if (k + 1 < t.length) expect(t[k + 1]!).toBeGreaterThan(tick);
    }
  });

  it('Wettlauf: alle Läufer stehen nach dem längsten Lauf am Ende, Platzierung mit Gleichstand', () => {
    const input = makeInput('random', 16, 1);
    const racers = (['bubble', 'selection', 'insertion'] as const).map((a) => makeRacer(a, runSort(a, input)));
    expect(raceLength(racers)).toBe(182);
    seekRace(racers, 0);
    expect(racers.every((r) => r.player.atStart || r.player.step.counters.comparisons === 0)).toBe(true);
    seekRace(racers, 134);
    expect(racers[1]!.player.atEnd).toBe(true);
    expect(racers[0]!.player.atEnd).toBe(false);
    seekRace(racers, 182);
    expect(racers.every((r) => r.player.atEnd)).toBe(true);
    expect(placements([182, 134, 135])).toEqual([3, 1, 2]);
    expect(placements([10, 10, 12])).toEqual([1, 1, 3]);
  });

  it('Wettlauf auf sortierter Eingabe: Auswahl zuletzt, Einfügen und Bubble Sort mit Abbruch vorn', () => {
    const input = makeInput('sorted', 16);
    const totals = (['bubblestop', 'selection', 'insertion'] as const).map((a) => totalTicks(runSort(a, input)));
    expect(totals).toEqual([15, 120, 15]);
    expect(placements(totals)).toEqual([1, 3, 1]);
  });

  it('niceStep wählt 1, 2 oder 5 mal Zehnerpotenz', () => {
    expect(niceStep(496)).toBe(100);
    expect(niceStep(31)).toBe(10);
    expect(niceStep(5)).toBe(1);
    expect(niceStep(1000)).toBe(200);
    expect(niceStep(0)).toBeGreaterThan(0);
  });
});

/* ---------------------------------------------------------------- */
/* Aufgaben                                                          */
/* ---------------------------------------------------------------- */

describe('Aufgaben', () => {
  const nums = Array.from({ length: TASK_COUNT * 6 }, (_, i) => i + 1);

  it('achtzehn Arten: neun auf Grundniveau, neun auf erhöhtem Niveau', () => {
    expect(TASK_COUNT).toBe(18);
    const kinds = Array.from({ length: TASK_COUNT }, (_, i) => makeTask(i + 1));
    expect(kinds.filter((t) => t.level === 'basic')).toHaveLength(9);
    expect(kinds.filter((t) => t.level === 'advanced')).toHaveLength(9);
    expect(kinds.map((t) => t.kind)).toEqual(Array.from({ length: 18 }, (_, i) => i + 1));
  });

  it('deterministisch: dieselbe Nummer ergibt dieselbe Aufgabe', () => {
    for (const n of nums) expect(makeTask(n)).toEqual(makeTask(n));
  });

  it('nach achtzehn Aufgaben kommen neue Zahlen', () => {
    const same = Array.from({ length: 18 }, (_, i) => JSON.stringify(makeTask(i + 1)) === JSON.stringify(makeTask(i + 19)));
    expect(same.filter(Boolean).length).toBeLessThan(6);
  });

  it('ungültige Nummern werden aufgefangen', () => {
    expect(makeTask(0).n).toBe(1);
    expect(makeTask(-5).n).toBe(1);
    expect(makeTask(Number.NaN).n).toBe(1);
    expect(makeTask(2.6).n).toBe(3);
  });

  it('Texte in beiden Sprachen, Lösung vorhanden, Auswahl ohne doppelte Antworten, Index gültig', () => {
    for (const n of nums) {
      const t = makeTask(n);
      expect(t.question.de.length, `Aufgabe ${n}`).toBeGreaterThan(20);
      expect(t.question.en.length).toBeGreaterThan(20);
      expect(t.solution.de.length).toBeGreaterThan(20);
      expect(t.solution.en.length).toBeGreaterThan(20);
      expect(t.question.de + t.solution.de).not.toMatch(/undefined|NaN|\[object/);
      expect(t.question.en + t.solution.en).not.toMatch(/undefined|NaN|\[object/);
      if (t.options) {
        expect(t.options.length).toBeGreaterThanOrEqual(3);
        expect(t.options.length).toBeLessThanOrEqual(4);
        expect(new Set(t.options.map((o) => o.de)).size).toBe(t.options.length);
        expect(t.answer).toBeGreaterThanOrEqual(0);
        expect(t.answer).toBeLessThan(t.options.length);
      } else {
        expect(Number.isInteger(t.answer)).toBe(true);
        expect(t.unit).toBeDefined();
      }
    }
  });

  it('Auswahlaufgaben zum Zustand: die richtige Antwort ist der Zustand nach dem Durchlauf laut Modell', () => {
    const parse = (s: string) => JSON.parse(s) as number[];
    for (const n of nums) {
      const t = makeTask(n);
      if (![1, 4].includes(t.kind)) continue;
      const algo: Algo = t.kind === 1 ? 'bubble' : 'selection';
      const expected = runSort(algo, t.show).passes[0]!;
      expect(parse(t.options![t.answer]!.de), `Aufgabe ${n}`).toEqual(expected);
      // alle Ablenker sind andere Reihungen
      t.options!.forEach((o, i) => {
        if (i !== t.answer) expect(parse(o.de)).not.toEqual(expected);
      });
    }
  });

  it('Aufgabe Art 10: richtige Antwort ist der Zustand nach dem zweiten Durchlauf', () => {
    for (const n of nums) {
      const t = makeTask(n);
      if (t.kind !== 10) continue;
      const algo: Algo = t.question.de.startsWith('Insertion Sort') ? 'insertion' : 'bubble';
      expect(JSON.parse(t.options![t.answer]!.de)).toEqual(runSort(algo, t.show).passes[1]);
    }
  });

  it('Aufgabe Art 5: das genannte Verfahren erzeugt genau den gezeigten Zwischenstand, die anderen nicht', () => {
    for (const n of nums) {
      const t = makeTask(n);
      if (t.kind !== 5) continue;
      const names = ['bubble', 'selection', 'insertion'] as const;
      const shownName = t.options![t.answer]!.de;
      const map: Record<string, Algo> = { 'Bubble Sort': 'bubble', 'Selection Sort': 'selection', 'Insertion Sort': 'insertion' };
      const algo = map[shownName]!;
      expect(runSort(algo, t.show).passes[0]).toEqual(t.show2);
      for (const other of names.filter((a) => a !== algo)) expect(runSort(other, t.show).passes[0]).not.toEqual(t.show2);
    }
  });

  it('Zahlenaufgaben: Antwort stimmt mit dem Modell überein', () => {
    for (const n of nums) {
      const t = makeTask(n);
      const input = t.show;
      switch (t.kind) {
        case 2:
          expect(t.answer).toBe(runSort('selection', input).counters.comparisons);
          expect(t.answer).toBe(pairs(input.length));
          break;
        case 3:
          expect(t.answer).toBe(runSort('bubblestop', input).counters.comparisons);
          expect(t.answer).toBe(input.length - 1);
          break;
        case 6:
          expect(t.answer).toBe(runSort('bubble', input).counters.swaps);
          expect(t.answer).toBe(inversions(input));
          break;
        case 7:
          expect(t.answer).toBe(runSort('insertion', input).counters.shifts);
          expect(t.answer).toBe(inversions(input));
          break;
        case 12:
          expect(t.answer).toBe(runSort('bubblestop', input).counters.comparisons);
          expect(t.answer).toBeLessThan(pairs(input.length));
          break;
        case 8: {
          const a = Number(/für (\d+) Elemente \d+ Vergleiche/.exec(t.question.de)?.[1] ?? /braucht für (\d+) Elemente/.exec(t.question.de)?.[1]);
          expect(t.answer).toBe(pairs(2 * a));
          expect(t.answer).toBe(runSort('selection', makeInput('reversed', 2 * a)).counters.comparisons);
          break;
        }
        default:
          break;
      }
    }
  });

  it('Stabilitätsaufgabe: richtige Antwort entsteht durch den genannten Algorithmus', () => {
    for (const n of nums) {
      const t = makeTask(n);
      if (t.kind !== 9) continue;
      const text = t.options![t.answer]!.de;
      const selection = t.question.de.includes('Selection Sort');
      if (selection) expect(text).toMatch(/^\[1, (\d)b, \1a\]$/);
      else expect(text).toMatch(/^\[1, (\d)a, \1b\]$/);
    }
  });

  it('Aufgabe Art 11 (günstigster Fall): Selection Sort hat keinen günstigsten Fall, die anderen den sortierten', () => {
    for (const n of nums) {
      const t = makeTask(n);
      if (t.kind !== 11) continue;
      const correct = t.options![t.answer]!.de;
      if (t.question.de.includes('Selection Sort')) expect(correct).toBe('bei allen Eingaben gleich viele');
      else expect(correct).toBe('schon sortiert');
    }
  });

  it('checkTask: Nummer bei Auswahl, ganze Zahl sonst, ungültig bei Unsinn', () => {
    const choice = makeTask(1);
    const right = String(choice.answer + 1);
    expect(checkTask(choice, right)).toBe('ok');
    expect(checkTask(choice, String(((choice.answer + 1) % 4) + 1))).toBe('wrong');
    expect(checkTask(choice, '0')).toBe('invalid');
    expect(checkTask(choice, '9')).toBe('invalid');
    expect(checkTask(choice, '')).toBe('invalid');
    expect(checkTask(choice, 'abc')).toBe('invalid');
    const num = makeTask(2);
    expect(checkTask(num, String(num.answer))).toBe('ok');
    expect(checkTask(num, ` ${num.answer},0 `)).toBe('ok');
    expect(checkTask(num, String(num.answer + 1))).toBe('wrong');
    expect(checkTask(num, '1e3')).toBe('invalid');
    expect(checkTask(num, '2,5')).toBe('invalid');
  });

  it('Aufgabe 1 zeigt die Eingabe, auf die sich die Frage bezieht, und nennt sie im Text', () => {
    const t = makeTask(1);
    expect(t.question.de).toContain(`[${t.show.join(', ')}]`);
    expect(t.question.en).toContain(`[${t.show.join(', ')}]`);
  });
});

/* ---------------------------------------------------------------- */
/* Beispiele, Parameter, Texte                                       */
/* ---------------------------------------------------------------- */

describe('Definition der Simulation', () => {
  const params = sim.params as readonly { key: string; type: string; options?: { value: string }[]; min?: number; max?: number; step?: number }[];
  const keys = new Set(params.map((p) => p.key));
  const opts = (k: string) => (params.find((p) => p.key === k)!.options ?? []).map((o) => o.value);

  it('acht Ansichten, mindestens acht Beispiele, mindestens zehn Aufgaben', () => {
    expect(opts('mode')).toEqual(['selbst', 'schritt', 'rennen', 'kurven', 'eigen', 'fall', 'aufwand', 'ueben']);
    expect(sim.presets!.length).toBeGreaterThanOrEqual(8);
    expect(TASK_COUNT).toBeGreaterThanOrEqual(10);
  });

  it('Parameter-Schlüssel kurz, ohne Unterstrich am Anfang, eindeutig', () => {
    expect(keys.size).toBe(params.length);
    for (const k of keys) {
      expect(k.startsWith('_')).toBe(false);
      expect(k.length).toBeLessThanOrEqual(5);
    }
  });

  it('Menüs passen zu den Daten', () => {
    expect(opts('alg')).toEqual(ALL);
    expect(opts('inp')).toEqual([...INPUT_KINDS]);
    expect(opts('ca')).toEqual([...COST_KINDS]);
    expect(opts('mt')).toEqual(['comparisons', 'moves']);
  });

  it('Beispiele: nur bekannte Schlüssel, erlaubte Werte, eindeutige Kennungen', () => {
    const ids = new Set<string>();
    for (const pr of sim.presets!) {
      expect(ids.has(pr.id)).toBe(false);
      ids.add(pr.id);
      expect(pr.label.de.length).toBeGreaterThan(5);
      expect(pr.label.en.length).toBeGreaterThan(5);
      for (const [k, val] of Object.entries(pr.values)) {
        expect(keys.has(k), `${pr.id}: ${k}`).toBe(true);
        const def = params.find((p) => p.key === k)! as Parameters<typeof sanitize>[0];
        expect(sanitize(def, val), `${pr.id}.${k}`).toBe(val);
      }
    }
  });

  it('Beispiele versprechen, was sie zeigen', () => {
    const preset = (id: string) => ({ ...defaultValues(sim.params), ...sim.presets!.find((p) => p.id === id)!.values }) as Record<string, string | number | boolean>;
    const run = (id: string, algoKey = 'alg') => {
      const v = preset(id);
      return runSort(v[algoKey] as Algo, makeInput(v.inp as InputKind, v.n as number, v.sd as number));
    };
    const rev5 = run('rev5');
    expect(rev5.counters).toEqual({ comparisons: 10, swaps: 10 });
    expect(run('sorted-b0').counters).toEqual({ comparisons: 28, swaps: 0 });
    expect(run('sorted-b1').counters).toEqual({ comparisons: 7, swaps: 0 });
    expect(run('sorted-sel').counters.comparisons).toBe(28);
    expect(run('ins12').result).toHaveLength(12);
    const race = preset('race-rev');
    expect(race.mode).toBe('rennen');
    expect(race.n).toBe(16);
    const cost = preset('cost-sel');
    expect(COST_KINDS.map((k) => costCurve('selection', k, 'comparisons')[14]!.v)).toEqual([120, 120, 120]);
    expect(cost.n).toBe(16);
    expect(preset('quiz').mode).toBe('ueben');
    expect(preset('self').ns).toBe(6);
  });

  it('Standardwerte ergeben eine gültige Ansicht', () => {
    const d = defaultValues(sim.params);
    expect(d.mode).toBe('schritt');
    expect(d.n).toBe(8);
    expect(d.sp).toBe('2');
  });

  it('Selbst sortieren: höchstens 7 Elemente, damit jedes Tippziel am Handy mindestens 44 px breit ist', () => {
    const ns = params.find((p) => p.key === 'ns')!;
    expect(ns.max).toBeLessThanOrEqual(7);
    expect(320 / ns.max!).toBeGreaterThanOrEqual(44);
  });

  it('die Strings sind in beiden Sprachen vollständig und haben dieselben Platzhalter', () => {
    const de = STRINGS.de as Record<string, string>;
    const en = STRINGS.en as Record<string, string>;
    expect(Object.keys(en).sort()).toEqual(Object.keys(de).sort());
    const holes = (s: string) => [...s.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort();
    for (const k of Object.keys(de)) {
      expect(de[k]!.length, k).toBeGreaterThan(0);
      expect(en[k]!.length, k).toBeGreaterThan(0);
      expect(holes(en[k]!), k).toEqual(holes(de[k]!));
    }
  });

  it('jeder im Code benutzte Textschlüssel existiert', () => {
    const de = STRINGS.de as Record<string, string>;
    const files = ['index.ts', 'scene-self.ts', 'scene-steps.ts', 'scene-race.ts', 'scene-cost.ts', 'scene-curves.ts', 'scene-props.ts', 'scene-cases.ts', 'scene-quiz.ts', 'common.ts'];
    const used = new Set<string>();
    for (const f of files) {
      const code = readFileSync(`src/simulations/informatik/sortieren/${f}`, 'utf8');
      for (const m of code.matchAll(/\b(?:tr|v\.tr|ctx\.t)\(\s*'(\w+)'/g)) used.add(m[1]!);
      for (const m of code.matchAll(/\?\s*'(\w+)'\s*:\s*'(\w+)'/g)) {
        if (de[m[1]!] !== undefined) used.add(m[1]!);
        if (de[m[2]!] !== undefined) used.add(m[2]!);
      }
    }
    for (const k of used) expect(de[k], `Schlüssel ${k}`).toBeDefined();
    expect(used.size).toBeGreaterThan(40);
  });

  it('Text der Strings: Platzhalter vorhanden', () => {
    expect(STRINGS.de.selfSolved).toContain('{c}');
  });
});

describe('Code in der Lehrsprache', () => {
  it('Zeilennummern der wichtigen Stellen zeigen auf die richtigen Zeilen', () => {
    expect(CODE.bubble[LINES.bubble.compare - 1]).toContain('if f[j] > f[j + 1]');
    expect(CODE.bubble[LINES.bubble.swap - 1]).toContain('f[j], f[j + 1] = f[j + 1], f[j]');
    expect(CODE.bubble[LINES.bubble.pass - 1]).toContain('for i in range(n - 1)');
    expect(CODE.bubblestop[LINES.bubblestop.compare - 1]).toContain('if f[j] > f[j + 1]');
    expect(CODE.bubblestop[LINES.bubblestop.flag - 1]).toContain('swapped = True');
    expect(CODE.bubblestop[LINES.bubblestop.check - 1]).toContain('if not swapped');
    expect(CODE.bubblestop[LINES.bubblestop.stop - 1]).toContain('break');
    expect(CODE.selection[LINES.selection.compare - 1]).toContain('if f[j] < f[m]');
    expect(CODE.selection[LINES.selection.newMin - 1]).toContain('m = j');
    expect(CODE.selection[LINES.selection.check - 1]).toContain('if m != i');
    expect(CODE.selection[LINES.selection.swap - 1]).toContain('f[i], f[m] = f[m], f[i]');
    expect(CODE.insertion[LINES.insertion.compare - 1]).toContain('while j >= 0 and f[j] > x');
    expect(CODE.insertion[LINES.insertion.shift - 1]).toContain('f[j + 1] = f[j]');
    expect(CODE.insertion[LINES.insertion.dec - 1]).toContain('j = j - 1');
    expect(CODE.insertion[LINES.insertion.place - 1]).toContain('f[j + 1] = x');
  });

  it('die Vergleichs- und Tauschschritte tragen die Zeile des Codes, in der sie passieren', () => {
    const r = runSort('selection', [3, 1, 2]);
    const cmpLines = new Set(r.steps.filter((s) => s.text.de.startsWith('Vergleiche')).map((s) => s.line));
    expect([...cmpLines]).toEqual([LINES.selection.compare]);
    const swapLines = new Set(r.steps.filter((s) => s.text.de.startsWith('Vertausche')).map((s) => s.line));
    expect([...swapLines]).toEqual([LINES.selection.swap]);
  });

  it('Index ab 0, Python-nahe Schreibweise, keine Schlüsselwörter anderer Sprachen', () => {
    for (const algo of ALL) {
      const code = CODE[algo].join('\n');
      expect(code).toMatch(/^def \w+\(f\):/);
      expect(code).not.toMatch(/\bfunction\b|\bvar\b|\blet\b|\{|\};|\+\+|;/);
      expect(code).toMatch(/range\(/);
    }
  });

  it('schmale Einrückung halbiert die führenden Leerzeichen', () => {
    expect(narrowIndent(['def f():', '    x = 1', '        y = 2'])).toEqual(['def f():', '  x = 1', '    y = 2']);
  });

  it('Zeiger auf demselben Platz werden zusammengefasst', () => {
    const merged = mergePointers([
      { index: 1, label: 'i', series: 0 },
      { index: 1, label: 'm', series: 5 },
      { index: 2, label: 'j', series: 3 },
      { index: 1, label: 'i', series: 0 },
    ]);
    expect(merged).toHaveLength(2);
    expect(merged.find((p) => p.index === 1)!.label).toBe('i,m');
    expect(tagLetter(0)).toBe('a');
    expect(tagLetter(27)).toBe('b');
  });
});

describe('Lernmaterial', () => {
  const de = readFileSync('src/content/simulations/de/sortieren.md', 'utf8');
  const en = readFileSync('src/content/simulations/en/sortieren.md', 'utf8');
  const params = sim.params as readonly { key: string; type: string; options?: { value: string }[]; min?: number; max?: number; step?: number }[];
  const links = (md: string) => [...md.matchAll(/\]\(\?([^)]*)\)/g)].map((m) => m[1]!);

  it('Umfang: Deutsch mindestens 140 Zeilen, Englisch ähnlich lang', () => {
    expect(de.split('\n').length).toBeGreaterThanOrEqual(140);
    expect(en.split('\n').length).toBeGreaterThanOrEqual(de.split('\n').length - 12);
  });

  it('beide Sprachen haben dieselben Abschnitte und dieselben Links', () => {
    const heads = (md: string) => md.split('\n').filter((l) => l.startsWith('## ')).length;
    expect(heads(en)).toBe(heads(de));
    expect(links(en)).toEqual(links(de));
    expect(links(de).length).toBeGreaterThanOrEqual(20);
  });

  it('jeder Link setzt nur bekannte Parameter auf erlaubte Werte', () => {
    for (const q of links(de)) {
      const search = new URLSearchParams(q);
      for (const [k, val] of search) {
        if (k === '_hide') {
          expect(val).toBe('1');
          continue;
        }
        const def = params.find((p) => p.key === k);
        expect(def, `${q}: ${k}`).toBeDefined();
        if (def!.type === 'boolean') expect(['0', '1'], `${q}: ${k}`).toContain(val);
        else if (def!.type === 'choice') expect(def!.options!.map((o) => o.value), `${q}: ${k}`).toContain(val);
        else if (def!.type === 'number') {
          const x = Number(val);
          expect(x, `${q}: ${k}`).toBeGreaterThanOrEqual(def!.min!);
          expect(x, `${q}: ${k}`).toBeLessThanOrEqual(def!.max!);
        }
      }
    }
  });

  it('Aufgaben haben Lösungen, Grund- und erhöhtes Niveau, Unterrichtsideen mit Unplugged-Variante', () => {
    expect((de.match(/<details>/g) ?? []).length).toBeGreaterThanOrEqual(10);
    expect((en.match(/<details>/g) ?? []).length).toBe((de.match(/<details>/g) ?? []).length);
    expect(de).toContain('**Grundniveau**');
    expect(de).toContain('**Erhöhtes Niveau**');
    expect(de).toMatch(/Unplugged/);
    expect(de).toMatch(/waage/i);
    expect(en).toMatch(/Unplugged/);
    expect(en).toMatch(/balance scale/);
  });

  it('nennt die Fachbegriffe Feld, Reihung, Array, Selection Sort und durch Einfügen', () => {
    for (const w of ['Feld', 'Reihung', 'Array', 'Selection Sort', 'Insertion Sort', 'stabil']) expect(de).toContain(w);
    for (const w of ['array', 'Selection Sort', 'Insertion Sort', 'stable']) expect(en).toContain(w);
  });

  it('Zahlen in den Lösungen stimmen mit dem Modell überein', () => {
    // Aufgabe 3: 28 und 7 Vergleiche
    expect(runSort('bubble', makeInput('sorted', 8)).counters.comparisons).toBe(28);
    expect(runSort('bubblestop', makeInput('sorted', 8)).counters.comparisons).toBe(7);
    // Aufgabe 9 und 10: Takte und Vergleiche
    expect(de).toContain('134 Takte');
    expect(de).toContain('135 Takte');
    expect(de).toContain('182 Takte');
    expect(de).toContain('120, Selection Sort: 120, Bubble Sort mit Abbruch: 29, Insertion Sort: 17');
    // Aufgabe 11: Mittel etwa 69
    expect(Math.round(cost('insertion', 'random', 16, 'comparisons'))).toBe(69);
  });

  it('enthält keine Landesbezüge und keine Modellnamen', () => {
    for (const md of [de, en]) expect(md).not.toMatch(/Bayern|Sachsen|Lernbereich|Jahrgangsstufe/);
  });
});
