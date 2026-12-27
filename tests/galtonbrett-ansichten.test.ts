import { describe, expect, it } from 'vitest';
import { seededRandom } from '../src/sim-core';
import {
  countsOfRun, experimentRun, maxDeviation, nthPath, parsePath, pathIndex, pathProbability, pathsThroughEdge, pathText, rangeBins, rangeProbability, rights, sigmaBins,
} from '../src/simulations/mathematik/galtonbrett/model';
import { ADVANCED_TYPES, BASIC_TYPES, CLAIMS, checkTask, makeTask, parseAnswer, typeOf } from '../src/simulations/mathematik/galtonbrett/tasks';
import { holdFormulas } from '../src/simulations/mathematik/galtonbrett/notation';
import { percent, powers } from '../src/simulations/mathematik/galtonbrett/ui';
import { Formatter } from '../src/sim-core';

describe('galtonbrett: ein Weg', () => {
  it('liest R und L, ergänzt Fehlendes und kürzt', () => {
    expect(parsePath('rllr', 4)).toEqual([1, 0, 0, 1]);
    expect(parsePath('R x R', 2)).toEqual([1, 1]);
    expect(parsePath('L', 3)).toEqual([0, 0, 1]);
    expect(parsePath('RRRRR', 2)).toEqual([1, 1]);
  });
  it('zählt alle Wege zu Fach 2 bei 4 Reihen in alphabetischer Reihenfolge', () => {
    const list = Array.from({ length: 6 }, (_, i) => pathText(nthPath(4, 2, i)));
    expect(list).toEqual(['LLRR', 'LRLR', 'LRRL', 'RLLR', 'RLRL', 'RRLL']);
    list.forEach((s, i) => expect(pathIndex(parsePath(s, 4))).toBe(i));
    expect(pathText(nthPath(4, 2, 6))).toBe('LLRR');
  });
  it('Wahrscheinlichkeit: RLR bei p = 0,7 ist 0,7 · 0,3 · 0,7 = 0,147', () => {
    expect(pathProbability([1, 0, 1], 0.7)).toBeCloseTo(0.147, 12);
    expect(pathProbability([1, 0, 1], 0.7, 2)).toBeCloseTo(0.21, 12);
    expect(pathProbability([1, 0, 1], 0.7, 0)).toBe(1);
    expect(rights([1, 0, 1])).toBe(2);
  });
  it('Kanten: oben teilen sich die Wege zu Fach 2 (n = 4) in 3 + 3', () => {
    expect(pathsThroughEdge(4, 2, 0, 0, 0)).toBe(3);
    expect(pathsThroughEdge(4, 2, 0, 0, 1)).toBe(3);
    expect(pathsThroughEdge(4, 2, 2, 2, 1)).toBe(0);
  });
});

describe('galtonbrett: Bereiche', () => {
  it('höchstens 3 bei n = 8: (1 + 8 + 28 + 56) / 256', () => {
    expect(rangeBins('le', 8, 0.5, 3, 0)).toEqual([0, 3]);
    expect(rangeProbability(8, 0.5, 0, 3)).toBeCloseTo(93 / 256, 12);
    expect(rangeProbability(8, 0.5, 4, 8)).toBeCloseTo(163 / 256, 12);
    expect(rangeBins('between', 8, 0.5, 6, 2)).toEqual([2, 6]);
    expect(rangeBins('ge', 4, 0.5, 9, 0)).toEqual([4, 4]);
  });
  it('σ-Umgebung: n = 16, p = 0,5 ⇒ 8 ± 2 ⇒ Fächer 6 bis 10', () => {
    expect(sigmaBins(16, 0.5, 1)).toEqual([6, 10]);
    expect(sigmaBins(16, 0.5, 2)).toEqual([4, 12]);
    // (8008 + 11440 + 12870 + 11440 + 8008) / 65536
    expect(rangeProbability(16, 0.5, 6, 10)).toBeCloseTo(51766 / 65536, 12);
  });
  it('bei n = 1 kann die σ-Umgebung leer sein', () => {
    const [lo, hi] = sigmaBins(1, 0.5, 0.5);
    expect(lo).toBeGreaterThan(hi);
    expect(rangeProbability(1, 0.5, lo, hi)).toBe(0);
  });
});

describe('galtonbrett: Versuch gegen Theorie', () => {
  it('größte Abweichung von Hand: 3 von 4 Kugeln in Fach 1 (n = 1)', () => {
    expect(maxDeviation([1, 3], 0.5)).toBeCloseTo(0.25, 12);
    expect(maxDeviation([0, 0], 0.5)).toBeNaN();
  });
  it('gleiche Nummer, gleicher Versuch; Zählstand passt', () => {
    const a = experimentRun(8, 0.5, 200, seededRandom(5));
    expect([...a]).toEqual([...experimentRun(8, 0.5, 200, seededRandom(5))]);
    expect(countsOfRun(a, 8, 50).reduce((s, c) => s + c, 0)).toBe(50);
    expect(countsOfRun(a, 8, 0).every((c) => c === 0)).toBe(true);
  });
});

describe('galtonbrett: Üben', () => {
  it('mindestens 14 Aufgabenarten in zwei Niveaus', () => {
    expect(new Set([...BASIC_TYPES, ...ADVANCED_TYPES]).size).toBeGreaterThanOrEqual(14);
    expect(typeOf(1, 1)).toBe('pathbin');
    expect(typeOf(BASIC_TYPES.length + 1, 1)).toBe('pathbin');
  });
  it('jede Aufgabe ist lösbar, zweisprachig und reproduzierbar', () => {
    for (const level of [1, 2] as const) {
      for (let q = 1; q <= 300; q++) {
        const t = makeTask(q, level);
        expect(makeTask(q, level)).toEqual(t);
        expect(t.question.de && t.question.en && t.solution.de && t.solution.en).toBeTruthy();
        expect(Number.isFinite(t.answer)).toBe(true);
        expect(checkTask(t, String(t.answer).replace('.', ',')).ok).toBe(true);
        if (t.kind === 'prob') {
          expect(t.answer).toBeGreaterThan(0.015);
          expect(t.answer).toBeLessThanOrEqual(1);
          expect(checkTask(t, `${(t.answer * 100).toFixed(1).replace('.', ',')} %`).ok).toBe(true);
        }
      }
    }
  });
  it('„Stimmt das?“ hat wahre und falsche Aussagen', () => {
    for (const list of Object.values(CLAIMS)) expect(new Set(list.map((c) => c.truth)).size).toBe(2);
    const truths = [1, 2, 3, 4, 5, 6].map((round) => makeTask(round * BASIC_TYPES.length, 1).truth);
    expect(new Set(truths).size).toBe(2);
  });
  it('Antworten: Prozent, Bruch und Dezimalzahl', () => {
    expect(parseAnswer('3/8', 'prob')).toBeCloseTo(0.375, 12);
    expect(parseAnswer('37,5 %', 'prob')).toBeCloseTo(0.375, 12);
    expect(parseAnswer('37,5', 'prob')).toBeCloseTo(0.375, 12);
    expect(parseAnswer('0,375', 'prob')).toBeCloseTo(0.375, 12);
    expect(parseAnswer('1/0', 'prob')).toBeNull();
    expect(parseAnswer('', 'num')).toBeNull();
  });
});

describe('galtonbrett: Schreibweisen', () => {
  const de = new Formatter('de');
  it('„=“ exakt, „≈“ gerundet, nie „≈ 0 %“', () => {
    expect(percent(de, 0.375)).toBe('= 37,5\u00a0%');
    expect(percent(de, 93 / 256)).toBe('≈ 36,3\u00a0%');
    expect(percent(de, 1e-9)).toBe('< 0,0001\u00a0%');
    expect(powers(de, 0.5, 2, 3)).toBe('0,5⁵');
    expect(powers(de, 0.7, 2, 1)).toBe('0,7² · 0,3¹');
  });
  it('Formeln bleiben zusammen', () => {
    expect(holdFormulas('Also P(X = 2) = 6 ÷ 16').split(' ')).toContain('P(X\u00a0=\u00a02)\u00a0=\u00a06\u00a0÷\u00a016');
  });
});
