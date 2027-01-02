import { describe, expect, it } from 'vitest';
import { checkAnswer, type Level } from '../src/sim-core/bio';
import { ceilPercent, cycleState, families, full, geneState, PHASES, share, T_MAX } from '../src/simulations/biologie/krebs/model';
import { STAGES } from '../src/simulations/biologie/krebs/names';
import { KINDS, makeTask } from '../src/simulations/biologie/krebs/tasks';

describe('krebs: Modelle', () => {
  it('Zellzyklus: 24 Stunden, ohne Schaden eine Teilung', () => {
    expect(PHASES.reduce((s, p) => s + p.h, 0)).toBe(24);
    expect(cycleState(5, false, true, false)).toMatchObject({ phase: 'g1', status: 'lauf', damaged: false });
    expect(cycleState(15, false, true, false).phase).toBe('s');
    expect(cycleState(24, false, true, false).status).toBe('geteilt');
  });
  it('mit p53 hält die Zelle an, repariert oder stirbt', () => {
    expect(cycleState(11, true, true, false).status).toBe('halt');
    expect(cycleState(16, true, true, false)).toMatchObject({ status: 'halt', pos: 11, damaged: true });
    expect(cycleState(17, true, true, false)).toMatchObject({ status: 'lauf', damaged: false });
    expect(cycleState(T_MAX, true, true, false).status).toBe('geteilt');
    for (let t = 17; t <= T_MAX; t++) expect(cycleState(t, true, true, true).status).toBe('tod');
  });
  it('ohne p53 wird der Schaden weitergegeben', () => {
    for (const severe of [false, true]) expect(cycleState(27, true, false, severe)).toMatchObject({ status: 'geteilt', damaged: true });
  });
  it('Gas wirkt mit einem Allel, die Bremse fällt erst mit beiden aus', () => {
    expect(geneState(0, 0)).toMatchObject({ control: 'normal', divide: 1, die: 1 });
    expect(geneState(1, 0).control).toBe('gas');
    expect(geneState(0, 1).control).toBe('normal');
    expect(geneState(0, 2).control).toBe('bremse');
    expect(geneState(2, 2).control).toBe('beides');
    expect(geneState(1, 2).divide).toBeGreaterThan(geneState(1, 0).divide);
  });
  it('Alter: Prüfwerte des Steckbriefs', () => {
    expect(share(1, 50, 1) * 100).toBeCloseTo(39.3, 1);
    expect(share(5, 50, 1) * 100).toBeCloseTo(0.94, 2);
    expect(share(5, 80, 1) * 100).toBeCloseTo(5.1, 1);
    expect(share(5, 50, 2)).toBeGreaterThan(share(5, 50, 1));
  });
  it('Zellfamilien: Zahl wächst mit Alter und Rate, liegt nahe beim Mittel', () => {
    for (let k = 1; k <= 6; k++) {
      let last = 0;
      for (let a = 0; a <= 90; a += 10) {
        const n = full(families(k, a, 1));
        expect(n).toBeGreaterThanOrEqual(last);
        expect(full(families(k, a, 3))).toBeGreaterThanOrEqual(n);
        expect(Math.abs(n - share(k, a, 1) * 100)).toBeLessThan(15);
        last = n;
      }
    }
    expect(families(3, 50, 1)[0]).toHaveLength(3);
    expect(ceilPercent(7.3)).toBe(10);
    expect(ceilPercent(93)).toBe(100);
  });
  it('sechs Gewebestufen', () => expect(STAGES).toHaveLength(6));
});

describe('krebs: Aufgaben', () => {
  const nums = (s: string) => (s.match(/\d+(?:[.,]\d+)?/g) ?? []).map((x) => x.replace(',', '.')).sort();
  it('sind eindeutig, in beiden Sprachen gleich und richtig gerechnet', () => {
    for (const level of ['grund', 'erhoeht'] as Level[])
      for (let n = 1; n <= 210; n++) {
        const t = makeTask(n, level);
        expect(t.kind).toBe(KINDS[level][(n - 1) % 7]);
        expect(nums(t.question.en)).toEqual(nums(t.question.de));
        expect(nums(t.solution.en)).toEqual(nums(t.solution.de));
        const d = t.data as Record<string, number>;
        if (t.choices) {
          expect(new Set(t.choices.map((c) => c.de)).size).toBe(4);
          expect(new Set(t.choices.map((c) => c.en)).size).toBe(4);
          expect(checkAnswer(t, String(t.answer))).toBe(true);
          expect(checkAnswer(t, String((t.answer % 4) + 1))).toBe(false);
        } else {
          expect(checkAnswer(t, String(Math.round(t.answer * 10) / 10).replace('.', ','))).toBe(true);
          expect(checkAnswer(t, String(t.answer * 1.5))).toBe(false);
        }
        if (t.kind === 'teilungen') expect(t.answer).toBe(2 ** d.n!);
        if (t.kind === 'modell') expect(t.answer).toBeCloseTo((1 - Math.exp(-0.01 * d.a!)) ** d.k! * 100, 9);
        if (t.kind === 'verdopplung') {
          expect(2 ** t.answer).toBeGreaterThanOrEqual(d.N!);
          expect(2 ** (t.answer - 1)).toBeLessThan(d.N!);
        }
      }
  });
});
