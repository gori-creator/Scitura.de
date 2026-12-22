/**
 * Einzahl und Mehrzahl in den Sortier-Simulationen und in „Laufzeit“: Nirgends
 * darf „1 Vergleiche“, „1 Werte“ oder „1 swaps“ entstehen.
 */
import { describe, expect, it } from 'vitest';
import { Formatter } from '../src/sim-core';
import { count, fill, isSorted, LINES, makeInput, moves, ownChanged, runSort } from '../src/sim-core/info';
import { STRINGS as bubble } from '../src/simulations/informatik/bubble-sort/strings';
import { makeTask as bubbleTask } from '../src/simulations/informatik/bubble-sort/tasks';
import { STRINGS as insertion } from '../src/simulations/informatik/insertion-sort/strings';
import { makeTask as insertionTask } from '../src/simulations/informatik/insertion-sort/tasks';
import { MAX_COUNT_N, MAX_SET, PROGRAM, PROGRAMS, type ProgramId } from '../src/simulations/informatik/laufzeit/model';
import { whyText } from '../src/simulations/informatik/laufzeit/scene-count';
import { STRINGS as laufzeit } from '../src/simulations/informatik/laufzeit/strings';
import { makeTask as laufzeitTask } from '../src/simulations/informatik/laufzeit/tasks';
import { STRINGS as merge } from '../src/simulations/informatik/merge-sort/strings';
import { makeTask as mergeTask } from '../src/simulations/informatik/merge-sort/tasks';
import { STRINGS as quick } from '../src/simulations/informatik/quicksort/strings';
import { makeTask as quickTask } from '../src/simulations/informatik/quicksort/tasks';
import { STRINGS as selection } from '../src/simulations/informatik/selection-sort/strings';
import { parseOwn } from '../src/simulations/informatik/selection-sort/model';
import { makeTask as selectionTask } from '../src/simulations/informatik/selection-sort/tasks';
import { fixedFront } from '../src/simulations/informatik/selection-sort/scene-steps';
import { CASES } from '../src/simulations/informatik/sortieren/cases';
import { runAny } from '../src/simulations/informatik/sortieren/model';
import { makeRacer, raceLength, raceMoves, seekRace } from '../src/simulations/informatik/sortieren/scene-race';
import { STRINGS as sortieren } from '../src/simulations/informatik/sortieren/strings';
import { makeTask as sortierenTask } from '../src/simulations/informatik/sortieren/tasks';

const WORDS = [
  'Vergleiche', 'Vergleichen', 'Vertauschungen', 'Tausche', 'Verschiebungen', 'Fehlstände', 'Bewegungen', 'Werte', 'Werten', 'Elemente', 'Elementen',
  'Ebenen', 'Aufrufe', 'Durchläufe', 'Schritte', 'Plätze', 'Plätzen', 'Teile', 'Karten', 'Zahlen', 'Takte', 'Takten', 'Auswahlen', 'Eingaben',
  'comparisons', 'swaps', 'shifts', 'inversions', 'moves', 'values', 'elements', 'levels', 'calls', 'passes', 'steps', 'positions', 'parts', 'cards', 'numbers', 'ticks', 'merges', 'selections', 'inputs',
];
/** „1 Werte“, aber nicht „21 Werte“ oder „2,1 Werte“. */
const WRONG = new RegExp(`(^|[^0-9.,\\u202f])1[ \\u00a0\\u202f](${WORDS.join('|')})(?![A-Za-zÄÖÜäöüß])`);
/** Formeln wie „k − 1 Vergleiche“ und Verben wie „the minimum 1 swaps“ oder „1 moves aside“ sind richtig. */
const bad = (texts: readonly string[]): string[] => texts.filter((t) => WRONG.test(t.replace(/− 1 |(minimum|The) 1 swaps with|1 moves (aside|forward|to)/g, '')));

describe('fill und count', () => {
  it('wählt nach dem Wert Einzahl oder Mehrzahl', () => {
    expect(fill('{n} {n|Zug|Züge}', { n: 1 })).toBe('1 Zug');
    expect(fill('{n} {n|Zug|Züge}', { n: '1' })).toBe('1 Zug');
    expect(fill('{n} {n|Zug|Züge}', { n: 0 })).toBe('0 Züge');
    expect(fill('{n} {n|Zug|Züge}', { n: '1\u202f000' })).toBe('1\u202f000 Züge');
    expect(fill('{m|wäre es|wären es} {m}', { m: 1 })).toBe('wäre es 1');
    expect(fill('{a} bleibt')).toBe('{a} bleibt');
    expect(count(1, 'Wert', 'Werte')).toBe('1 Wert');
    expect(count(11, 'Wert', 'Werte')).toBe('11 Werte');
  });
});

describe('Texte mit dem Wert 1', () => {
  const all = { bubble, selection, insertion, merge, quick, sortieren, laufzeit };
  for (const [name, strings] of Object.entries(all)) {
    it(name, () => {
      for (const table of [strings.de, strings.en] as Record<string, string>[]) {
        const out = Object.values(table).map((s) => fill(s, Object.fromEntries([...s.matchAll(/\{(\w+)/g)].map((m) => [m[1]!, 1]))));
        expect(bad(out)).toEqual([]);
      }
    });
  }
  it('Begründungen der Alltagsfälle', () => {
    const out = CASES.flatMap((c) => Object.values(c.verdict).flatMap(([, t]) => [fill(t.de, { c: 1, m: 1 }), fill(t.en, { c: 1, m: 1 })]));
    expect(bad(out)).toEqual([]);
  });
});

describe('Aufgaben 1 bis 999', () => {
  const makers = { bubbleTask, selectionTask, insertionTask, mergeTask, quickTask, sortierenTask, laufzeitTask };
  for (const [name, make] of Object.entries(makers)) {
    it(name, () => {
      const out: string[] = [];
      for (let n = 1; n <= 999; n++) out.push(...JSON.stringify(make(n)).split('"'));
      expect([...new Set(bad(out))]).toEqual([]);
    });
  }
});

describe('Meldungen der Schritte im Kern', () => {
  it('Schlussmeldung bei kleinen Listen', () => {
    const inputs = [[1], [2, 1], [1, 2], [2, 1, 3], ...[2, 3, 4].map((n) => makeInput('nearly', n, 3))];
    const out: string[] = [];
    for (const algo of ['bubble', 'bubblestop', 'selection', 'insertion'] as const) for (const a of inputs) out.push(...runSort(algo, a).steps.flatMap((s) => [s.text.de, s.text.en]));
    expect(bad(out)).toEqual([]);
  });
});

const tvOf = (table: Record<string, string>) => ({
  tr: (key: string, vars: Record<string, string | number> = {}) => fill(table[key]!, vars),
  fmt: new Formatter('de'),
});

describe('Verdopplungstest: Die Begründung nennt keinen falschen Faktor', () => {
  const tv = tvOf(laufzeit.de);
  const why = (id: ProgramId, n: number) => whyText(tv, id, n, { n, m: 2 * n, a: PROGRAM[id].count(n), b: PROGRAM[id].count(2 * n), t: 'T' });
  it('für jedes Programm und jedes n', () => {
    for (const id of PROGRAMS) {
      for (let n = 1; n <= (id === 'auswahl' ? MAX_SET : MAX_COUNT_N); n++) {
        const [a, b] = [PROGRAM[id].count(n), PROGRAM[id].count(2 * n)];
        const text = why(id, n);
        if (text.includes('genau doppelt')) expect(b).toBe(2 * a);
        if (text.includes('viermal')) expect(Math.abs(b / a - 4)).toBeLessThanOrEqual(0.4);
        if (text.includes('mehr als doppelt')) expect(b / a).toBeLessThanOrEqual(2.2);
      }
    }
  });
  it('nennt bei kleinem n den wirklichen Faktor', () => {
    expect(why('paare', 2)).toContain('das 6-Fache');
    expect(why('paare', 8)).toContain('viermal');
    expect(why('nhalb', 2)).toContain('das 4-Fache');
    expect(why('paare', 1)).toContain('keinen Faktor');
    expect(bad([why('paare', 2), why('halb', 2), why('schleife', 1)])).toEqual([]);
  });
});

describe('Eigene Zahlen', () => {
  it('erkennt Weggelassenes und Verändertes', () => {
    for (const raw of ['-5 3,5 150', '3.5', '100', '1 2 x', '1 '.repeat(13)]) expect(ownChanged(raw, parseOwn(raw))).toBe(true);
    for (const raw of ['', '17 5 23 8 8 2', '4,4;7 1', ' 05 9 ']) expect(ownChanged(raw, parseOwn(raw))).toBe(false);
  });
});

describe('Wettlauf: Bewegungen', () => {
  it('zählt die Ablagen von Merge Sort mit', () => {
    const racer = makeRacer('merge', runAny('merge', makeInput('random', 12, 2)));
    seekRace([racer], raceLength([racer]));
    expect(raceMoves([racer])).toBe(String(moves(racer.player.step.counters)));
    expect(Number(raceMoves([racer]))).toBeGreaterThan(0);
  });
});

describe('Aufgaben ohne irreführende Fälle', () => {
  it('Bubble Sort, erster Durchlauf: Das Maximum steht nie schon hinten', () => {
    for (let n = 1; n <= 999; n += 10) {
      const f = bubbleTask(n).cards!;
      expect(f[f.length - 1], `Aufgabe ${n}`).not.toBe(Math.max(...f));
    }
  });
  it('Selection Sort, erster Durchlauf: Das Minimum steht nie schon vorn', () => {
    for (let n = 4; n <= 999; n += 18) {
      const task = sortierenTask(n);
      expect(task.show[0], `Aufgabe ${n}`).not.toBe(Math.min(...task.show));
    }
  });
  it('„Schon sortierte Daten“ nur bei sortierter Eingabe', () => {
    for (let n = 13; n <= 999; n += 18) {
      const task = sortierenTask(n);
      if (task.solution.de.includes('Schon sortierte Daten')) expect(isSorted(task.show), `Aufgabe ${n}`).toBe(true);
    }
  });
});

describe('Selection Sort: Zähler „vorn fertig“', () => {
  it('zählt den Platz gleich nach dem Tausch mit', () => {
    for (const step of runSort('selection', [3, 1, 2, 5, 4]).steps.filter((s) => s.line === LINES.selection.swap)) {
      const i = Number(step.state.vars.find(([name]) => name === 'i')![1]);
      expect(fixedFront(step)).toBe(i + 1);
    }
  });
});
