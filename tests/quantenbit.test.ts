/** Simulation „Quantenbits (Einführung)“: Modell, Meldungen, Aufgaben, Beispiele, Bilder und Zeichnen. */
import { existsSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { Formatter } from '../src/sim-core';
import { sanitize, valuesEqual } from '../src/sim-core/params';
import type { ParamDef } from '../src/sim-core/types';
import sim, { countOf, errorOf, stepOf } from '../src/simulations/informatik/quantenbit';
import { stateName, stateText, type View } from '../src/simulations/informatik/quantenbit/common';
import { ENTANGLED, PRODUCTS } from '../src/simulations/informatik/quantenbit/data';
import * as M from '../src/simulations/informatik/quantenbit/model';
import { PRESETS } from '../src/simulations/informatik/quantenbit/presets';
import { bitMessage, bitRows, drawBit } from '../src/simulations/informatik/quantenbit/scene-bit';
import { canMessage, countText, digitsOf, drawCan, memoryText, searchNumbers, taskRows, TOPICS } from '../src/simulations/informatik/quantenbit/scene-can';
import { calcLine, coinLine, drawGates, gateMessage, hasDoubleH } from '../src/simulations/informatik/quantenbit/scene-gates';
import { drawMeasure, manyResult, measureMessage, singleResults, singleState, type MeasureState } from '../src/simulations/informatik/quantenbit/scene-measure';
import { drawMyths, measureInBetween, mythMessage, MYTHS, singleShots, threeQubitRuns } from '../src/simulations/informatik/quantenbit/scene-myths';
import { drawQuiz, showSolution } from '../src/simulations/informatik/quantenbit/scene-quiz';
import { aliceRows, countLines, currentPair, drawTwo, manyCounts, measuredIndex, twoMessage } from '../src/simulations/informatik/quantenbit/scene-two';
import { STRINGS } from '../src/simulations/informatik/quantenbit/strings';
import { checkTask, CONCEPTS, GATE_CASES, makeTask, TASK_COUNT } from '../src/simulations/informatik/quantenbit/tasks';
import { IMAGES } from '../src/simulations/informatik/quantenbit/tiles';

const tv = (lang: 'de' | 'en' = 'de') => ({
  lang,
  fmt: new Formatter(lang),
  tr: (key: string, vars: Record<string, string | number> = {}) => {
    const s = (STRINGS[lang] as Record<string, string>)[key];
    expect(s, key).toBeDefined();
    return s!.replace(/\{(\w+)\|([^|{}]*)\|([^|{}]*)\}/g, (_m, k, a, b) => (String(vars[k]) === '1' ? a : b)).replace(/\{(\w+)\}/g, (m, k) => (k in vars ? String(vars[k]) : m));
  },
});

/* ---------------- Unabhängige Matrixrechnung ---------------- */
const R = 1 / Math.sqrt(2);
const MATRIX: Record<string, number[][]> = {
  X: [
    [0, 1],
    [1, 0],
  ],
  Z: [
    [1, 0],
    [0, -1],
  ],
  H: [
    [R, R],
    [R, -R],
  ],
};
const I2 = [
  [1, 0],
  [0, 1],
];
const kron = (a: number[][], b: number[][]): number[][] =>
  Array.from({ length: 4 }, (_, i) => Array.from({ length: 4 }, (_, j) => a[i >> 1]![j >> 1]! * b[i & 1]![j & 1]!));
const times = (m: number[][], v: readonly number[]): number[] => m.map((row) => row.reduce((s, x, j) => s + x * v[j]!, 0));
const PAIR_MATRIX = (op: M.PairOp): number[][] =>
  op === 'CN'
    ? [
        [1, 0, 0, 0],
        [0, 1, 0, 0],
        [0, 0, 0, 1],
        [0, 0, 1, 0],
      ]
    : op[1] === '1'
      ? kron(MATRIX[op[0]!]!, I2)
      : kron(I2, MATRIX[op[0]!]!);

const ANGLES = Array.from({ length: 73 }, (_, i) => -180 + i * 5);
const circuits = (max: number): M.Gate[][] => {
  const out: M.Gate[][] = [[]];
  for (let i = 0; i < out.length; i++) if (out[i]!.length < max) for (const g of M.GATES) out.push([...out[i]!, g]);
  return out;
};
const close = (a: readonly number[], b: readonly number[]) => a.forEach((x, i) => expect(x).toBeCloseTo(b[i]!, 9));

describe('Ein Qubit', () => {
  it('Prüfwerte: 30° gibt 75 % und 25 %', () => {
    const q = M.fromAngle(30);
    expect(q[0]).toBeCloseTo(0.866025, 5);
    expect(q[1]).toBeCloseTo(0.5, 9);
    close(M.probabilities(q), [0.75, 0.25]);
    expect(M.angleOf(q)).toBeCloseTo(30, 9);
  });
  it('jeder Winkel ergibt Summe 1', () => {
    for (const d of ANGLES) {
      const q = M.fromAngle(d);
      expect(M.norm(q)).toBeCloseTo(1, 12);
      const [p0, p1] = M.probabilities(q);
      expect(p0 + p1).toBeCloseTo(1, 12);
    }
  });
  it('Rundungsreste werden zu 0, ±1 und ±1/√2', () => {
    expect(M.fromAngle(90)).toEqual([0, 1]);
    expect(M.fromAngle(180)).toEqual([-1, 0]);
    expect(M.fromAngle(45)).toEqual([Math.SQRT1_2, Math.SQRT1_2]);
    expect(M.snap(1e-15)).toBe(0);
  });
  it('Gatter stimmen mit der Matrixrechnung überein', () => {
    for (const d of ANGLES) for (const g of M.GATES) close(M.applyGate(g, M.fromAngle(d)), times(MATRIX[g]!, M.fromAngle(d)));
  });
  it('alle Schaltungen bis Länge 4 erhalten die Summe 1 und lassen sich rückgängig machen', () => {
    const all = circuits(4);
    expect(all.length).toBe(1 + 3 + 9 + 27 + 81);
    for (const c of all) {
      for (const d of [0, 17, 45, 90, -60, 135]) {
        const start = M.fromAngle(d);
        const end = M.finalState(start, c);
        expect(M.norm(end)).toBeCloseTo(1, 9);
        close(M.finalState(end, [...c].reverse()), start);
      }
    }
  });
  it('H·H = 1, X = H·Z·H, Z ändert die Wahrscheinlichkeiten nicht', () => {
    for (const d of ANGLES) {
      const q = M.fromAngle(d);
      close(M.finalState(q, ['H', 'H']), q);
      close(M.finalState(q, ['H', 'Z', 'H']), M.applyGate('X', q));
      close(M.probabilities(M.applyGate('Z', q)), M.probabilities(q));
    }
    expect(M.probabilities(M.finalState(M.fromAngle(0), ['H', 'Z', 'H']))).toEqual([0, 1]);
  });
  it('Gatter sind Spiegelungen an der angegebenen Achse', () => {
    for (const g of M.GATES)
      for (const d of [0, 10, 75, -130]) {
        const image = M.angleOf(M.applyGate(g, M.fromAngle(d)));
        const expected = 2 * M.mirrorAngle(g) - d;
        expect(Math.cos(((image - expected) * Math.PI) / 180)).toBeCloseTo(1, 9);
      }
  });
  it('liest Schaltungen aus dem Link und begrenzt sie', () => {
    expect(M.parseCircuit('hzx')).toEqual(['H', 'Z', 'X']);
    expect(M.parseCircuit('H H?ab1H H H')).toEqual(['H', 'H', 'H', 'H']);
    expect(M.parseCircuit('')).toEqual([]);
  });
  it('Münzvergleich: H wird zum Münzwurf', () => {
    expect(M.coinProbability(0, ['H', 'H'])).toBe(0.5);
    expect(M.coinProbability(0, ['X'])).toBe(1);
    expect(M.coinProbability(0, ['H', 'Z', 'X'])).toBe(0.5);
    expect(M.probabilities(M.finalState(M.fromAngle(0), ['H', 'H']))[1]).toBe(0);
  });
});

describe('Messen', () => {
  it('nach der Messung liefert dieselbe Messung dasselbe', () => {
    for (let seed = 1; seed <= 60; seed++) {
      const list = M.repeatMeasure(M.fromAngle(45), seed, 8);
      expect(new Set(list).size).toBe(1);
    }
  });
  it('beide Ergebnisse kommen vor, sichere Zustände sind sicher', () => {
    const first = Array.from({ length: 40 }, (_, i) => M.repeatMeasure(M.fromAngle(45), i + 1, 1)[0]);
    expect(new Set(first).size).toBe(2);
    expect(M.sampleBits(M.fromAngle(90), 3, 50).every((b) => b === 1)).toBe(true);
    expect(M.sampleBits(M.fromAngle(0), 3, 50).every((b) => b === 0)).toBe(true);
  });
  it('Häufigkeiten nähern sich den Wahrscheinlichkeiten (fester Startwert)', () => {
    for (const d of [30, 45, 60, -45, 120]) {
      const q = M.fromAngle(d);
      const share = M.countOnes(M.sampleBits(q, 7, 10000)) / 10000;
      expect(Math.abs(share - M.probabilities(q)[1])).toBeLessThan(0.015);
    }
  });
  it('gleiche Nummer, gleiches Ergebnis; laufender Anteil passt zur Zählung', () => {
    const q = M.fromAngle(30);
    const bits = M.sampleBits(q, 5, 500);
    expect(Array.from(M.sampleBits(q, 5, 500))).toEqual(Array.from(bits));
    const share = M.runningShare(bits);
    expect(share[499]).toBeCloseTo(M.countOnes(bits) / 500, 12);
    expect(share[9]).toBeCloseTo(M.countOnes(bits, 10) / 10, 12);
  });
  it('Zustand der Ansicht: vor und nach der Messung', () => {
    const s: MeasureState = { angle: 45, measured: 0, seed: 3, n: 100, shown: Infinity, hidden: false };
    expect(singleResults(s)).toEqual([]);
    expect(singleState(s)).toEqual(M.fromAngle(45));
    const after = { ...s, measured: 3 };
    expect(singleResults(after).length).toBe(3);
    expect(singleState(after)).toEqual(M.collapsed(singleResults(after)[0]!));
    expect(manyResult(after).n).toBe(100);
    expect(manyResult({ ...after, shown: 10 }).n).toBe(10);
  });
});

describe('Zwei Qubits', () => {
  it('jede Operation stimmt mit der Matrix aus dem Tensorprodukt überein', () => {
    let states: M.Pair[] = [M.START_PAIR];
    for (let depth = 0; depth < 3; depth++) {
      const next: M.Pair[] = [];
      for (const s of states)
        for (const op of M.PAIR_OPS) {
          const out = M.applyPairOp(op, s);
          close(out, times(PAIR_MATRIX(op), s));
          expect(M.norm(out)).toBeCloseTo(1, 9);
          next.push(out);
        }
      states = next;
    }
  });
  it('CNOT auf allen vier Grundzuständen', () => {
    const want = ['00', '01', '11', '10'];
    for (let i = 0; i < 4; i++) {
      const out = M.applyPairOp('CN', M.collapsedPair(i));
      expect(M.BASIS[out.findIndex((x) => x === 1)]).toBe(want[i]);
    }
  });
  it('H und CNOT verschränken: gleiche Ergebnisse, Randverteilung 50:50', () => {
    const bell = M.finalPair(['H1', 'CN']);
    close(bell, [R, 0, 0, R]);
    expect(M.isEntangled(bell)).toBe(true);
    expect(M.determinant(bell)).toBeCloseTo(0.5, 9);
    const counts = M.samplePairs(bell, 3, 1000);
    expect(counts[1] + counts[2]).toBe(0);
    expect(counts[0] + counts[3]).toBe(1000);
    expect(Math.abs(counts[0] - 500)).toBeLessThan(60);
    expect(M.marginalOne(bell, 1)).toBe(0.5);
    expect(M.marginalOne(bell, 2)).toBe(0.5);
  });
  it('Bobs Wahrscheinlichkeit hängt nie davon ab, was Alice tut', () => {
    const states = [...ENTANGLED, ...PRODUCTS].map((s) => s.state);
    for (const s of states) for (const a of M.ALICE) expect(M.bobAfter(s, a)).toBeCloseTo(M.marginalOne(s, 2), 9);
    // auch nach mehreren Operationen bei Alice
    for (const s of states) {
      const moved = M.finalPair(['H1', 'X1', 'H1', 'Z1'], s);
      expect(M.marginalOne(moved, 2)).toBeCloseTo(M.marginalOne(s, 2), 9);
    }
  });
  it('a·d − b·c trennt Produkt und verschränkt', () => {
    for (const s of PRODUCTS) expect(M.isEntangled(s.state), s.name).toBe(false);
    for (const s of ENTANGLED) expect(M.isEntangled(s.state), s.name).toBe(true);
    for (const a of [0, 20, 45, 100, -70]) for (const b of [0, 33, 90, 150]) expect(M.determinant(M.product(M.fromAngle(a), M.fromAngle(b)))).toBeCloseTo(0, 9);
  });
  it('Kurzschreibweise im Link', () => {
    expect(M.parsePairCircuit('HC')).toEqual(['H1', 'CN']);
    expect(M.parsePairCircuit('hxz?Zq')).toEqual(['H2', 'X2', 'Z2', 'Z1']);
    expect(M.parsePairCircuit('HHHHHHHHH').length).toBe(M.MAX_PAIR_OPS);
    for (const op of M.PAIR_OPS) expect(M.parsePairCircuit(M.formatPairCircuit([op]))).toEqual([op]);
  });
  it('Messergebnis trifft nie einen Zustand mit Wahrscheinlichkeit 0', () => {
    for (const s of [...ENTANGLED, ...PRODUCTS]) for (const r of [0, 0.25, 0.5, 0.75, 0.999999]) expect(M.pairProbabilities(s.state)[M.pairOutcome(s.state, r)]).toBeGreaterThan(0);
  });
  it('Ansicht: Messung, Zählung und Meldungen', () => {
    const s = { ops: ['H1', 'CN'] as M.PairOp[], measured: false, many: true, seed: 2, hidden: false };
    expect(currentPair(s)).toEqual(M.finalPair(s.ops));
    const measured = { ...s, measured: true };
    expect(currentPair(measured)).toEqual(M.collapsedPair(measuredIndex(measured)));
    expect([0, 3]).toContain(measuredIndex(measured));
    expect(manyCounts(s).reduce((a, b) => a + b, 0)).toBe(1000);
    expect(countLines(tv(), s)[4]).toContain('1000');
    expect(twoMessage(tv(), s).text).toContain('Verschränkt');
    expect(twoMessage(tv(), { ...s, ops: ['H1'] }).text).toContain('Produktzustand');
    expect(aliceRows(tv(), currentPair(s), false).every((r) => r[1] === '50 %')).toBe(true);
    expect(aliceRows(tv(), currentPair(s), true).every((r) => r[1] === '?')).toBe(true);
  });
});

describe('Viele Qubits, Suche, Störungen', () => {
  it('2ⁿ mit BigInt, auch für große n', () => {
    expect(M.amplitudeCount(10)).toBe(1024n);
    expect(M.amplitudeCount(30)).toBe(1073741824n);
    expect(M.amplitudeCount(100)).toBe(2n ** 100n);
    expect(M.amplitudeCount(10000)).toBe(2n ** BigInt(M.MAX_QUBITS));
    expect(countText(tv(), 10)).toBe('1024');
    expect(countText(tv(), 100)).toBe('≈ 1,27·10³⁰');
    expect(countText(tv('en'), 100)).toBe('≈ 1.27·10³⁰');
    expect(digitsOf(100)).toBe(31);
  });
  it('Speicherbedarf', () => {
    expect(M.inUnits(M.amplitudeBytes(30))).toEqual({ value: 16, unit: 'GiB' });
    expect(M.inUnits(M.amplitudeBytes(50))).toEqual({ value: 16, unit: 'PiB' });
    expect(memoryText(tv(), 1)).toBe('32 B');
    expect(memoryText(tv(), 300)).toContain('EiB');
  });
  it('Suche und Störungen', () => {
    expect(M.classicalAverage(1000000)).toBe(500000.5);
    expect(M.groverCalls(1000000)).toBe(785);
    expect(searchNumbers(6).n).toBe(1000000);
    expect(searchNumbers(99).n).toBe(1e12);
    expect(M.cleanShare(0.01, 100)).toBeCloseTo(0.366032, 5);
    const h = M.halfLife(0.01);
    expect(M.cleanShare(0.01, h)).toBeGreaterThanOrEqual(0.5);
    expect(M.cleanShare(0.01, h + 1)).toBeLessThan(0.5);
  });
});

describe('Meldungen und Texte', () => {
  it('DE und EN haben dieselben Schlüssel', () => {
    expect(Object.keys(STRINGS.en).sort()).toEqual(Object.keys(STRINGS.de).sort());
  });
  it('Zustände als Text', () => {
    const t = tv();
    expect(stateText(t, [0.866, -0.5])).toBe('0,866·|0⟩ − 0,5·|1⟩');
    expect(stateText(t, [0, 1])).toBe('|1⟩');
    expect(stateName(t, M.finalState(M.fromAngle(0), ['H']))).toBe('(|0⟩ + |1⟩)/√2');
    expect(stateName(t, M.fromAngle(-45))).toBe('(|0⟩ − |1⟩)/√2');
  });
  it('Meldung zum Pfeil, Tabelle und verdeckte Aufgabe', () => {
    const t = tv();
    expect(bitMessage(t, { angle: 90, classic: 0, hidden: false }).text).toContain('sicher 1');
    expect(bitMessage(t, { angle: -30, classic: 0, hidden: false }).text).toContain('Minuszeichen');
    expect(bitMessage(t, { angle: -135, classic: 0, hidden: false }).text).toContain('Beide Amplituden negativ');
    expect(bitMessage(t, { angle: 30, classic: 0, hidden: true }).text).toBe(STRINGS.de.guess);
    expect(bitRows(t, M.fromAngle(30), true).every((r) => r[2] === '?')).toBe(true);
    expect(measureMessage(t, { angle: 0, measured: 0, seed: 1, n: 10, shown: 10, hidden: false }).text).toContain('sicher 0');
    expect(gateMessage(t, { start: 0, gates: ['H', 'H'], at: 2, hidden: false }).text).toContain('Interferenz');
    expect(hasDoubleH(['H', 'Z', 'H'])).toBe(false);
    expect(calcLine(t, { start: 0, gates: ['H'], at: 1, hidden: false })).toContain('0,707');
    expect(coinLine(t, { start: 0, gates: ['H', 'H'], at: 2, hidden: false })).toBe('Münze: Ergebnis 1 mit 50 %. Qubit: Ergebnis 1 mit 0 %.');
  });
  it('Einzahl und Mehrzahl', () => {
    const t = tv();
    expect(canMessage(t, { topic: 'amp', qubits: 1, exp: 6, error: 1, gates: 1, hidden: false }).text).toContain('nur 1 Bit,');
    expect(t.tr('kNoiseAt', { m: 1, s: '99 %' })).toContain('1 Gatter:');
    expect(taskRows(t, true).every((r) => r[1] === '?')).toBe(true);
  });
  it('Werte aus kaputten Links werden abgefangen', () => {
    expect(countOf('7')).toBe(100);
    expect(countOf('10000')).toBe(10000);
    expect(errorOf('-4')).toBe(1);
    expect(stepOf('', 3)).toBe(3);
    expect(stepOf('9', 3)).toBe(3);
    expect(stepOf('-1', 3)).toBe(3);
    expect(stepOf('1', 3)).toBe(1);
    for (const def of sim.params as readonly ParamDef[]) {
      if (def.type === 'number') {
        for (const bad of [-1e9, 1e9, Number.NaN]) {
          const value = sanitize(def, bad) as number;
          expect(value).toBeGreaterThanOrEqual(def.min!);
          expect(value).toBeLessThanOrEqual(def.max!);
        }
      }
    }
  });
});

describe('Irrtümer', () => {
  it('Gegenbeispiele stimmen', () => {
    const shots = singleShots();
    expect(shots.every((b) => b === 0 || b === 1)).toBe(true);
    expect(new Set(shots).size).toBe(2);
    expect(threeQubitRuns().every((r) => /^[01]{3}$/.test(r))).toBe(true);
    expect(new Set(threeQubitRuns()).size).toBeGreaterThan(2);
    const q = measureInBetween();
    expect(q.without).toBe(1);
    expect(q.with).toBeCloseTo(0.5, 9);
  });
  it('Meldungen nennen die Auflösung nur offen', () => {
    for (let i = 1; i <= MYTHS; i++) {
      expect(mythMessage(tv(), { which: i, hidden: false })).toContain('Stimmt nicht.');
      expect(mythMessage(tv(), { which: i, hidden: true })).not.toContain('Stimmt nicht.');
    }
  });
});

describe('Aufgaben 1 bis 999', () => {
  it('Lösung wird angenommen, Antworten sind eindeutig, Texte sind vollständig', () => {
    for (let n = 1; n <= 999; n++) {
      const t = makeTask(n);
      expect(t.kind).toBe((n - 1) % TASK_COUNT);
      expect(t.level).toBe(t.kind < 6 ? 'basic' : 'advanced');
      for (const lang of ['de', 'en'] as const) {
        expect(t.question[lang].length, `${n}`).toBeGreaterThan(20);
        expect(t.solution[lang].length, `${n}`).toBeGreaterThan(10);
        expect(t.question[lang] + t.solution[lang]).not.toMatch(/undefined|NaN/);
      }
      if (t.options) {
        for (const lang of ['de', 'en'] as const) expect(new Set(t.options.map((o) => o[lang])).size, `${n}`).toBe(t.options.length);
        expect(t.options.length).toBe(4);
        expect(checkTask(t, String(t.answer + 1)), `${n}`).toBe('ok');
        expect(checkTask(t, String(((t.answer + 1) % 4) + 1))).toBe('wrong');
      } else {
        expect(Number.isFinite(t.answer)).toBe(true);
        expect(checkTask(t, String(t.answer).replace('.', ',')), `${n}`).toBe('ok');
        expect(checkTask(t, String(t.answer + 1))).toBe('wrong');
      }
    }
  });
  it('alle zwölf Arten kommen vor, Grenzen der Nummer werden abgefangen', () => {
    expect(new Set(Array.from({ length: 12 }, (_, i) => makeTask(i + 1).kind)).size).toBe(12);
    expect(makeTask(-5).n).toBe(1);
    expect(makeTask(5000).n).toBe(999);
    expect(makeTask(Number.NaN).n).toBe(1);
  });
  it('Zahlenantworten passen zu einer unabhängigen Rechnung', () => {
    for (let n = 1; n <= 999; n++) {
      const t = makeTask(n);
      const de = t.question.de;
      if (t.kind === 0) {
        const deg = Number(/bei (−?\d+)°/.exec(de)![1]!.replace('−', '-'));
        expect(t.answer).toBeCloseTo(Math.round(Math.sin((deg * Math.PI) / 180) ** 2 * 1000) / 10, 6);
      } else if (t.kind === 4) {
        const count = Number(/^([\d\s\u202f]+)/.exec(de)![1]!.replace(/\D/g, ''));
        const percent = Number(/mit (\d+) %/.exec(de)![1]);
        expect(t.answer).toBe(Math.round((count * percent) / 100));
      } else if (t.kind === 6) {
        const start = de.includes('Auf |1⟩') ? [0, 1] : [1, 0];
        const gates = /Gatter ([XZH, ]+)\./.exec(de)!;
        let state = start;
        for (const g of gates[1]!.split(', ')) state = times(MATRIX[g]!, state);
        expect(t.answer).toBeCloseTo(state[1]! ** 2 * 100, 6);
      } else if (t.kind === 10) {
        const q = Number(/um (\d+) Qubits/.exec(de)![1]);
        expect(t.answer).toBe(2 ** q);
      }
    }
  });
  it('Gatterfälle und Verständnisfragen sind eindeutig', () => {
    expect(GATE_CASES.length).toBeGreaterThanOrEqual(8);
    for (const c of CONCEPTS) expect(new Set([c.right.de, ...c.wrong.map((w) => w.de)]).size).toBe(4);
  });
  it('Lösung erst nach richtiger Antwort oder zwei Versuchen', () => {
    expect(showSolution({ verdict: 'ok', tries: 1 })).toBe(true);
    expect(showSolution({ verdict: 'wrong', tries: 1 })).toBe(false);
    expect(showSolution({ verdict: 'wrong', tries: 2 })).toBe(true);
    expect(showSolution({ verdict: null, tries: 0 })).toBe(false);
  });
  it('unsinnige Eingaben werden nicht gewertet', () => {
    const num = makeTask(1);
    for (const bad of ['', 'abc', '1e3', '--2']) expect(checkTask(num, bad)).toBe('invalid');
    const opt = makeTask(3);
    for (const bad of ['', '9', '0', 'x']) expect(checkTask(opt, bad)).toBe('invalid');
  });
});

describe('Beispiele und Bilder', () => {
  it('jeder Preset-Wert kommt unverändert an', () => {
    const defs = new Map((sim.params as readonly ParamDef[]).map((p) => [p.key, p]));
    expect(PRESETS.length).toBeGreaterThanOrEqual(8);
    for (const preset of PRESETS)
      for (const [key, value] of Object.entries(preset.values)) {
        const def = defs.get(key);
        expect(def, `${preset.id}.${key}`).toBeDefined();
        expect(valuesEqual(sanitize(def!, value), value as never), `${preset.id}.${key}`).toBe(true);
      }
  });
  it('jedes Bild steht in docs/BILDER.md, fehlende auch auf der Wunschliste', () => {
    const doc = readFileSync('docs/BILDER.md', 'utf8');
    const wish = readFileSync('docs/BILDER-WUNSCHLISTE.md', 'utf8');
    for (const [key, file] of Object.entries(IMAGES)) {
      expect(doc, file).toContain(`| \`${key}\` | \`src/assets/sims/quantenbit/${file}\``);
      if (!existsSync(`src/assets/sims/quantenbit/${file}`)) expect(wish, file).toContain(file);
    }
  });
});

/* ---------------- Zeichnen ohne Browser: nichts läuft aus der Fläche ---------------- */
interface Drawn {
  s: string;
  left: number;
  right: number;
  y: number;
  size: number;
}

function fakeView(width: number, lang: 'de' | 'en', hidden: Drawn[]): View {
  let size = 13;
  let align: CanvasTextAlign = 'left';
  const stack: [number, CanvasTextAlign][] = [];
  const measureText = (s: string) => ({ width: s.length * size * 0.52 });
  const g = new Proxy(
    {
      measureText,
      save: () => stack.push([size, align]),
      restore: () => ([size, align] = stack.pop() ?? [13, 'left']),
      fillText: (s: string, x: number, y: number) => {
        const w = measureText(s).width;
        const left = align === 'center' ? x - w / 2 : align === 'right' ? x - w : x;
        hidden.push({ s, left, right: left + w, y, size });
      },
      createLinearGradient: () => ({ addColorStop: () => {} }),
    } as Record<string, unknown>,
    {
      get: (target, prop: string) => (prop in target ? target[prop] : () => {}),
      set: (_target, prop, value) => {
        if (prop === 'font') size = Number(/(\d+(\.\d+)?)px/.exec(String(value))![1]);
        if (prop === 'textAlign') align = value as CanvasTextAlign;
        return true;
      },
    },
  ) as unknown as CanvasRenderingContext2D;
  const series = ['#2c5fd6', '#cc3f76', '#0f6544', '#b8600c', '#7052dc', '#0a7d96'];
  return {
    ...tv(lang),
    g,
    th: { dark: false, bg: '#ffffff', grid: '#ddd', gridMinor: '#eee', axis: '#333', text: '#111111', muted: '#555555', series, font: 'sans-serif', mathFont: 'serif' },
    hit: () => {},
    compact: width < 560,
    image: () => null,
  };
}

const SIZES: [string, number, number][] = [
  ['Handy', 331, 591],
  ['Schreibtisch', 760, 580],
];

describe.each(SIZES)('Zeichnen %s', (_name, w, h) => {
  const scenes: [string, (v: View, hidden: boolean) => void][] = [
    ['bit', (v, hidden) => drawBit(v, { x: 0, y: 0, w, h }, { angle: -135, classic: 1, hidden })],
    ['messen', (v, hidden) => drawMeasure(v, { x: 0, y: 0, w, h }, { angle: 30, measured: 6, seed: 6, n: 10000, shown: Infinity, hidden })],
    ['gatter', (v, hidden) => drawGates(v, { x: 0, y: 0, w, h }, { start: 30, gates: ['H', 'Z', 'H', 'X'], at: 4, hidden })],
    ['zwei', (v, hidden) => drawTwo(v, { x: 0, y: 0, w, h }, { ops: ['H1', 'CN', 'H2', 'X1', 'Z2', 'H1'], measured: false, many: true, seed: 2, hidden })],
    ...TOPICS.map((topic): [string, (v: View, hidden: boolean) => void] => [`kann-${topic}`, (v, hidden) => drawCan(v, { x: 0, y: 0, w, h }, { topic, qubits: 300, exp: 12, error: 0.1, gates: 1000, hidden })]),
    ...Array.from({ length: MYTHS }, (_, i): [string, (v: View, hidden: boolean) => void] => [`irrtum-${i + 1}`, (v, hidden) => drawMyths(v, { x: 0, y: 0, w, h }, { which: i + 1, hidden })]),
    ...Array.from({ length: 24 }, (_, i): [string, (v: View, hidden: boolean) => void] => [
      `aufgabe-${i + 1}`,
      (v) => drawQuiz(v, { x: 0, y: 0, w, h }, { n: i + 1, task: makeTask(i + 1), answer: '2', verdict: 'wrong', tries: 2, score: { right: 1, total: 2, streak: 0 } }),
    ]),
  ];
  it.each(scenes)('%s bleibt in der Fläche, Schrift mindestens 12 px', (_scene, draw) => {
    for (const lang of ['de', 'en'] as const)
      for (const veil of [false, true]) {
        const drawn: Drawn[] = [];
        draw(fakeView(w, lang, drawn), veil);
        expect(drawn.length).toBeGreaterThan(3);
        for (const d of drawn) {
          expect(d.size, d.s).toBeGreaterThanOrEqual(12);
          expect(d.left, d.s).toBeGreaterThanOrEqual(-6);
          expect(d.right, d.s).toBeLessThanOrEqual(w + 6);
          expect(d.y, d.s).toBeLessThanOrEqual(h + 2);
          expect(d.s).not.toMatch(/undefined|NaN|\{\w+\}/);
        }
      }
  });
});

describe('Lehrplan', () => {
  it('nur Sachsen LK 12 ordnet die Simulation zu', () => {
    const text = readFileSync('src/curriculum/lehrplaene/sachsen-gymnasium-informatik.ts', 'utf8');
    expect(text.match(/"quantenbit"/g)).toHaveLength(1);
  });
});
