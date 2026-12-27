import { describe, expect, it } from 'vitest';
import { chainValues, classify, foldsToReach, probeRows, solveTarget, thicknessMm, totalChange, undoPercent } from '../src/simulations/mathematik/exponentielles-wachstum/model';
import { SITUATIONS } from '../src/simulations/mathematik/exponentielles-wachstum/situations';
import { ADVANCED_TYPES, BASIC_TYPES, checkTask, makeTask } from '../src/simulations/mathematik/exponentielles-wachstum/tasks';

describe('Papier falten', () => {
  it('Dicke und Vergleichshöhen (von Hand: 0,1 mm · 2ⁿ)', () => {
    expect(thicknessMm(0)).toBeCloseTo(0.1);
    expect(thicknessMm(10)).toBeCloseTo(102.4);
    expect(thicknessMm(7)).toBeCloseTo(12.8);
    expect(foldsToReach(384_400_000_000)).toBe(42);
    expect(foldsToReach(10_000)).toBe(17);
  });
});

describe('Prozent und Faktor', () => {
  it('+10 % und −10 % heben sich nicht auf', () => {
    expect(chainValues(100, [10, -10])).toEqual([100, expect.closeTo(110), expect.closeTo(99)]);
    expect(totalChange([10, -10])).toBeCloseTo(-1);
    expect(totalChange([20, -20])).toBeCloseTo(-4);
    expect(undoPercent(25)).toBeCloseTo(-20);
    expect(undoPercent(-20)).toBeCloseTo(25);
  });
});

describe('Linear oder exponentiell', () => {
  it('Situationen sind richtig eingeordnet, mindestens zehn, auch „weder noch“', () => {
    expect(SITUATIONS.length).toBeGreaterThanOrEqual(10);
    for (const s of SITUATIONS) expect([s.title.de, classify(s.values)]).toEqual([s.title.de, s.kind]);
    expect(SITUATIONS.some((s) => s.kind === 'neither')).toBe(true);
  });
});

describe('Exponentialgleichung', () => {
  it('200 · 1,08ᵗ = 500', () => {
    const s = solveTarget(200, 8, 500);
    expect(s.status).toBe('ok');
    expect(s.t).toBeCloseTo(11.906, 3);
    expect(s.whole).toBe(12);
  });
  it('Sonderfälle', () => {
    expect(solveTarget(100, 0, 200).status).toBe('never');
    expect(solveTarget(100, 5, 100).status).toBe('start');
    expect(solveTarget(100, 5, 50).status).toBe('past');
    expect(solveTarget(1000, -50, 125)).toMatchObject({ status: 'ok', whole: 3 });
  });
  it('Probieren', () => {
    const p = probeRows(100, 100, 700);
    expect(p.whole.find((r) => r.reached)!.t).toBe(3);
    expect(p.tenth.at(-1)!.t).toBeCloseTo(2.9);
  });
});

describe('Aufgaben', () => {
  it('14 Arten in zwei Stufen, die eigene Lösung wird angenommen', () => {
    expect(new Set([...BASIC_TYPES, ...ADVANCED_TYPES]).size).toBe(14);
    for (const level of [1, 2] as const) {
      for (let q = 1; q <= 140; q++) {
        const t = makeTask(q, level);
        expect(Number.isFinite(t.answer)).toBe(true);
        expect(t.solution.length).toBeGreaterThan(0);
        const typed = t.options ? String(t.answer) : String(Math.round(t.answer * 1000) / 1000).replace('.', ',');
        expect([t.type, q, checkTask(t, typed).ok]).toEqual([t.type, q, true]);
        expect(checkTask(t, String(t.options ? (t.answer % t.options.length) + 1 : t.answer * 1.01 + 7)).ok).toBe(false);
        expect(checkTask(t, '').got).toBeNull();
        if (t.options) expect(new Set(t.options.map((o) => o.de)).size).toBe(t.options.length);
      }
    }
  });
});
