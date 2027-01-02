import { describe, expect, it } from 'vitest';
import { checkAnswer, type Level } from '../src/sim-core/bio';
import { CELLS, CLAIMS, expression, fate, founders, GENES, isRead, kept, markedMolecules, MARKS, molecules, N_MAX, openness, orangeShare, chromatinState, FOUNDERS } from '../src/simulations/biologie/epigenetik/model';
import { CLAIM } from '../src/simulations/biologie/epigenetik/names';
import { KINDS, makeTask } from '../src/simulations/biologie/epigenetik/tasks';

describe('epigenetik: Modelle', () => {
  it('jede Zelle liest genau eines der vier Gene, jedes Gen kommt einmal vor', () => {
    for (const c of CELLS) expect(GENES.filter((g) => isRead(c, g)).length).toBe(1);
    for (const g of GENES) expect(CELLS.filter((c) => isRead(c, g)).length).toBe(1);
  });
  it('Öffnungsgrad: gleich viele Anhänge halb, Acetyl öffnet, Methyl verdichtet', () => {
    for (let k = 0; k <= MARKS; k++) expect(openness(k, k)).toBeCloseTo(0.5, 12);
    // 1 / (1 + e^(−0,8 · 4))
    expect(openness(1, 5)).toBeCloseTo(0.9608, 3);
    expect(openness(7, 1)).toBeLessThan(0.01);
    expect(chromatinState(openness(7, 1))).toBe('zu');
    expect(chromatinState(openness(4, 4))).toBe('teils');
    expect(chromatinState(openness(1, 7))).toBe('offen');
  });
  it('Aktivator wirkt nur mit Enhancer, Repressor bremst', () => {
    expect(expression(true, false, true)).toBe(1);
    expect(expression(true, false, false)).toBeCloseTo(0.05, 12);
    expect(expression(false, false, true)).toBeCloseTo(0.05, 12);
    expect(expression(true, true, true)).toBeCloseTo(0.2, 12);
    expect(expression(true, false, true, 0.5)).toBeCloseTo(0.5, 12);
  });
  it('Teilungen: ohne Enzym 0,5 hoch n, mit Enzym 0,98 hoch n', () => {
    expect(kept(3, false)).toBeCloseTo(0.125, 12);
    expect(kept(2, true)).toBeCloseTo(0.9604, 12);
    expect(kept(0, false)).toBe(1);
    for (let n = 1; n <= N_MAX; n++) {
      expect(kept(n, true)).toBeGreaterThan(kept(n, false));
      expect(markedMolecules(n, false)).toBe(2);
      expect(markedMolecules(n, true)).toBe(molecules(n));
    }
  });
  it('X-Wahl ist zufällig, durch die Nummer festgelegt und im Mittel halb und halb', () => {
    expect(founders(7)).toEqual(founders(7));
    expect(founders(7)).not.toEqual(founders(8));
    expect(founders(7).length).toBe(FOUNDERS);
    const mean = Array.from({ length: 99 }, (_, i) => orangeShare(founders(i + 1))).reduce((a, b) => a + b) / 99;
    expect(mean).toBeGreaterThan(0.45);
    expect(mean).toBeLessThan(0.55);
  });
  it('Bienen: Gelée royale oder fehlendes Dnmt3 führen zu Königinnen', () => {
    expect(fate(true, true)).toBe('koenigin');
    expect(fate(false, true)).toBe('arbeiterin');
    expect(fate(false, false)).toBe('viele');
  });
  it('zu jeder der acht Aussagen gibt es eine Einordnung', () => {
    expect(CLAIM.length).toBe(8);
    expect(CLAIMS.length).toBe(8);
    expect(CLAIMS[3]).toBe('offen');
    expect(CLAIMS[6]).toBe('offen');
  });
});

describe('epigenetik: Aufgaben', () => {
  const nums = (s: string) => (s.match(/\d+(?:[.,]\d+)?/g) ?? []).map((x) => x.replace(',', '.')).sort();
  it('sind eindeutig, in beiden Sprachen gleich und richtig gerechnet', () => {
    for (const level of ['grund', 'erhoeht'] as Level[])
      for (let n = 1; n <= 210; n++) {
        const t = makeTask(n, level);
        expect(t.kind).toBe(KINDS[level][(n - 1) % 7]);
        expect(nums(t.question.en), t.question.de).toEqual(nums(t.question.de));
        expect(nums(t.solution.en), t.solution.de).toEqual(nums(t.solution.de));
        const d = t.data as Record<string, number>;
        if (t.choices) {
          expect(new Set(t.choices.map((c) => c.de)).size).toBe(t.choices.length);
          expect(new Set(t.choices.map((c) => c.en)).size).toBe(t.choices.length);
          expect(t.choices.length).toBe(4);
          expect(checkAnswer(t, String(t.answer))).toBe(true);
          expect(checkAnswer(t, String((t.answer % 4) + 1))).toBe(false);
        } else {
          expect(checkAnswer(t, String(t.answer).replace('.', ','))).toBe(true);
          expect(checkAnswer(t, String(t.answer + 3))).toBe(false);
        }
        if (t.kind === 'ohne') expect(t.answer).toBeCloseTo(100 / 2 ** d.n!, 9);
        if (t.kind === 'mit') expect(Math.abs(t.answer - 100 * 0.98 ** d.n!)).toBeLessThanOrEqual(0.5);
        if (t.kind === 'molekuele') expect(t.answer).toBe(2);
        if (t.kind === 'produkt') expect(t.answer).toBeCloseTo((d.o! * d.f!) / 100, 9);
        if (t.kind === 'xzahl') expect(t.answer).toBe(d.k! - 1);
      }
  });
});
