import { describe, expect, it } from 'vitest';
import { checkTask, dilute, EVERYDAY, makeTask, molarMassOf, smart, solution, soluteById, SOLUTES, TASK_KINDS, tintStrength } from '../src/simulations/chemie/konzentration/model';

describe('Konzentration: Lösung ansetzen', () => {
  it('β = m : V und c = n : V', () => {
    const s = solution(soluteById('kochsalz'), 5.844, 100);
    expect(s.M).toBeCloseTo(58.44, 1);
    expect(s.beta).toBeCloseTo(58.44, 2);
    expect(s.n).toBeCloseTo(0.1, 3);
    expect(s.c).toBeCloseTo(1, 3);
  });
  it('Kupfersulfat wird als Pentahydrat abgewogen', () => {
    expect(molarMassOf(soluteById('kupfersulfat'))).toBeCloseTo(249.7, 0);
  });
  it('Löslichkeit wird beachtet', () => {
    expect(solution(soluteById('kochsalz'), 40, 100).tooMuch).toBe(true);
    expect(solution(soluteById('kochsalz'), 20, 100).tooMuch).toBe(false);
    for (const s of SOLUTES) expect(s.maxBeta).toBeGreaterThan(0);
  });
  it('Farbe nur bei farbigen Lösungen, steigt mit c', () => {
    expect(tintStrength(soluteById('kochsalz'), 2)).toBe(0);
    const cu = soluteById('kupfersulfat');
    expect(tintStrength(cu, 0.1)).toBeLessThan(tintStrength(cu, 0.5));
    expect(tintStrength(cu, 10)).toBeLessThanOrEqual(1);
  });
});

describe('Konzentration: Verdünnen', () => {
  it('c₁ · V₁ = c₂ · V₂', () => {
    const d = dilute(1, 10, 100);
    expect(d.c2).toBeCloseTo(0.1, 6);
    expect(d.factor).toBe(10);
    expect(d.water).toBe(90);
    expect(d.c1 * d.V1).toBeCloseTo(d.c2 * d.V2, 9);
  });
  it('V₂ nie kleiner als V₁', () => {
    const d = dilute(2, 50, 20);
    expect(d.V2).toBe(50);
    expect(d.c2).toBeCloseTo(2, 6);
  });
});

describe('Konzentration: Alltag', () => {
  it('Infusion ≈ 0,154 mol/L, Blutzucker ≈ 5 mmol/L', () => {
    const inf = EVERYDAY.find((e) => e.id === 'infusion')!;
    expect(inf.beta / inf.M).toBeCloseTo(0.154, 2);
    const blut = EVERYDAY.find((e) => e.id === 'blut')!;
    expect((1000 * blut.beta) / blut.M).toBeGreaterThan(4);
    expect((1000 * blut.beta) / blut.M).toBeLessThan(6);
  });
  it('aufsteigend sortiert', () => {
    for (let i = 1; i < EVERYDAY.length; i++) expect(EVERYDAY[i]!.beta).toBeGreaterThan(EVERYDAY[i - 1]!.beta);
  });
  it('Zahlen auf drei gültige Ziffern', () => {
    expect(smart('de', 0.15406)).toBe('0,154');
    expect(smart('en', 58.44)).toBe('58.4');
    expect(smart('de', 1234)).toBe('1234');
  });
});

describe('Konzentration: Aufgaben', () => {
  it('alle Arten, beide Niveaus, Antworten prüfbar', () => {
    const kinds = new Set<string>();
    let lvl2 = 0;
    for (let n = 1; n <= 48; n++) {
      const t = makeTask(n);
      kinds.add(t.kind);
      if (t.level === 2) lvl2++;
      expect(Number.isFinite(t.answer)).toBe(true);
      expect(t.answer).toBeGreaterThan(0);
      expect(checkTask(t, String(t.answer))).toBe(true);
      expect(checkTask(t, 'x')).toBe(null);
      if (!t.choices) expect(checkTask(t, String(t.answer * 1.2 + 1))).toBe(false);
    }
    expect(kinds.size).toBe(TASK_KINDS.length);
    expect(lvl2).toBe(24);
  });
  it('Komma und Einheit werden akzeptiert', () => {
    const t = makeTask(TASK_KINDS.indexOf('dilute') + 1);
    expect(checkTask(t, `${String(t.answer).replace('.', ',')} mol/L`)).toBe(true);
  });
  it('Musterlösungen nennen das Ergebnis', () => {
    const t = makeTask(TASK_KINDS.indexOf('beta') + 1);
    expect(t.solution.de).toContain('g/L');
  });
});

describe('Aufgabe Massenanteil: Rundung', () => {
  it('auf eine Nachkommastelle gerundete Prozentwerte gelten', () => {
    let count = 0;
    for (let n = 1; n <= 600; n++) {
      const t = makeTask(n);
      if (t.kind !== 'percent') continue;
      count++;
      expect(checkTask(t, t.answer.toFixed(1).replace('.', ',')), `${n}`).toBe(true);
    }
    expect(count).toBeGreaterThan(0);
  });
});
