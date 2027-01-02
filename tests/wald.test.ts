import { describe, expect, it } from 'vitest';
import { checkAnswer } from '../src/sim-core/bio';
import { groundLight, growth, LEAVES, remaining, spread, spruces, startOf } from '../src/simulations/biologie/wald/model';
import { DWELLERS } from '../src/simulations/biologie/wald/names';
import { KINDS, makeTask } from '../src/simulations/biologie/wald/tasks';

describe('Der Wald im Jahr', () => {
  it('Licht am Boden: im April hell, im Sommer etwa 2 %, im Fichtenforst immer dunkel', () => {
    expect(groundLight('buche', 2)).toBeCloseTo(0.5, 5);
    expect(groundLight('buche', 4)).toBeCloseTo(0.362, 2);
    expect(groundLight('buche', 7)).toBeCloseTo(0.0196, 3);
    for (let m = 1; m <= 12; m++) expect(groundLight('fichte', m)).toBeCloseTo(0.0196, 3);
  });
  it('Laub: Esche vor Buche vor Fichte, mit Tieren schneller, ohne Lebewesen fast nichts', () => {
    expect(remaining('esche', 'grob', 2)).toBeCloseTo(0.091, 2);
    expect(remaining('buche', 'grob', 1)).toBeCloseTo(0.607, 2);
    expect(remaining('buche', 'fein', 1)).toBeCloseTo(0.799, 2);
    expect(remaining('esche', 'grob', 1)).toBeLessThan(remaining('buche', 'grob', 1));
    expect(remaining('buche', 'grob', 1)).toBeLessThan(remaining('fichte', 'grob', 1));
    for (const k of LEAVES) {
      expect(remaining(k, 'grob', 1)).toBeLessThan(remaining(k, 'fein', 1));
      expect(remaining(k, 'steril', 1)).toBeGreaterThan(0.95);
    }
  });
  it('Pilz hilft, bei Trockenheit besonders', () => {
    expect(growth(true, false)).toBeGreaterThan(growth(false, false));
    expect(growth(true, true) / growth(false, true)).toBeGreaterThan(growth(true, false) / growth(false, false));
  });
  it('Käfer: nur über direkte Nachbarn, im Mittel wie im Steckbrief', () => {
    const at = (rows: string[], s: number) => spread([...rows.join('')].map((c) => c === 'F'), s, rows[0]!.length);
    expect(at(['FF.', '.F.', 'F.F'], 0)).toEqual([0, 1, -1, -1, 2, -1, -1, -1, -1]);
    expect(at(['.F', 'F.'], 0)).toEqual([-1, -1, -1, -1]);
    const mean = (p: number) => {
      let sum = 0;
      for (let s = 1; s <= 99; s++) {
        const t = spruces(p, s);
        expect(t.filter(Boolean).length).toBe(p);
        sum += spread(t, startOf(t, -1, s)).filter((d) => d >= 0).length;
      }
      return sum / 99;
    };
    expect(mean(100)).toBe(100);
    expect(mean(40)).toBeLessThan(12);
    expect(mean(60)).toBeGreaterThan(18);
    expect(mean(60)).toBeLessThan(45);
    expect(mean(80)).toBeGreaterThan(68);
  });
  it('zwölf verschiedene Lebewesen mit mindestens einem Stockwerk', () => {
    expect(new Set(DWELLERS.map((d) => d.pic)).size).toBe(12);
    for (const d of DWELLERS) expect(d.at.length).toBeGreaterThan(0);
  });
  it('Aufgaben: lösbar, Antworten verschieden, Zahlen nachgerechnet', () => {
    for (const level of ['grund', 'erhoeht'] as const) {
      const seen = new Set<string>();
      for (let n = 1; n <= 60; n++) {
        const t = makeTask(n, level);
        seen.add(t.kind);
        expect(checkAnswer(t, String(t.answer))).toBe(true);
        if (t.choices) {
          expect(new Set(t.choices.map((c) => c.de)).size).toBe(4);
          expect(new Set(t.choices.map((c) => c.en)).size).toBe(4);
        }
        const d = t.data;
        if (t.kind === 'laubrechnung') expect(t.answer).toBeCloseTo((Number(d.m) * (100 - Number(d.p))) / 100, 6);
        if (t.kind === 'lichtanteil') expect(t.answer).toBeCloseTo((Number(d.top) * Number(d.p)) / 100, 6);
        if (t.kind === 'nachbarn') expect(t.answer).toBe(spread([...String(d.trees)].map((c) => c === '1'), Number(d.start), 5).filter((x) => x >= 0).length);
      }
      expect([...seen].sort()).toEqual([...KINDS[level]].sort());
    }
  });
});
