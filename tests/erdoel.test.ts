import { describe, expect, it } from 'vitest';
import { alkaneBp, checkTask, condenseHeight, crackEquation, FRACTIONS, fractionOfBp, landsIn, makeTask, rng, sampleChain, supplyAfterCracking, TASK_KINDS, yieldAt } from '../src/simulations/chemie/erdoel/model';

describe('erdoel: Fraktionen', () => {
  it('Anteile und Bedarf ergeben 100 %', () => {
    expect(FRACTIONS.reduce((s, f) => s + f.share, 0)).toBe(100);
    expect(FRACTIONS.reduce((s, f) => s + f.demand, 0)).toBe(100);
  });
  it('Siedetemperaturen steigen, Fraktionen passen zu den C-Zahlen', () => {
    for (let n = 2; n <= 40; n++) expect(alkaneBp(n)).toBeGreaterThan(alkaneBp(n - 1));
    expect(alkaneBp(10)).toBeCloseTo(174.1, 1);
    expect(alkaneBp(11)).toBeCloseTo(195.2, 1);
    expect(fractionOfBp(alkaneBp(3))).toBe('gas');
    expect(fractionOfBp(alkaneBp(8))).toBe('benzin');
    expect(fractionOfBp(alkaneBp(12))).toBe('kerosin');
    expect(fractionOfBp(alkaneBp(18))).toBe('diesel');
    expect(fractionOfBp(alkaneBp(25))).toBe('rest');
  });
  it('Kolonne: höher siedende Stoffe kondensieren weiter unten', () => {
    expect(condenseHeight(alkaneBp(3), 400)).toBe(1);
    expect(condenseHeight(alkaneBp(25), 400)).toBe(0);
    expect(condenseHeight(alkaneBp(8), 400)).toBeGreaterThan(condenseHeight(alkaneBp(16), 400));
    expect(landsIn(18, 300)).toBe('rest');
    expect(landsIn(18, 400)).toBe('diesel');
  });
  it('Ausbeute: alles verdampft bei 400 °C, bei 300 °C mehr Rückstand', () => {
    const a = yieldAt(400);
    expect(a.rest).toBeCloseTo(38, 6);
    const b = yieldAt(300);
    expect(b.rest).toBeGreaterThan(a.rest);
    expect(Object.values(b).reduce((s, x) => s + x, 0)).toBeCloseTo(100, 6);
  });
  it('Stichprobe der Kettenlängen trifft die Anteile ungefähr', () => {
    const r = rng(5);
    const cnt: Record<string, number> = {};
    for (let i = 0; i < 20000; i++) {
      const f = landsIn(sampleChain(r), 400);
      cnt[f] = (cnt[f] ?? 0) + 1;
    }
    for (const f of FRACTIONS) expect(Math.abs((cnt[f.id] ?? 0) / 200 - f.share)).toBeLessThan(1.5);
  });
});

describe('erdoel: Cracken', () => {
  it('Gleichung ausgeglichen, Angebot bleibt 100 %', () => {
    for (let n = 10; n <= 20; n++)
      for (let k = 2; k <= n - 2; k++) {
        const e = crackEquation(n, k);
        expect(e.alkane[0] + e.alkene[0]).toBe(n);
        expect(e.alkane[1] + e.alkene[1]).toBe(2 * n + 2);
      }
    const s = supplyAfterCracking(20);
    expect(Object.values(s).reduce((a, b) => a + b, 0)).toBeCloseTo(100, 6);
    expect(s.rest).toBeCloseTo(18, 6);
    expect(s.benzin).toBeCloseTo(32, 6);
  });
});

describe('erdoel: Aufgaben', () => {
  it('alle Arten lösbar', () => {
    for (let n = 1; n <= TASK_KINDS.length * 3; n++) {
      const t = makeTask(n);
      expect(t.kind).toBe(TASK_KINDS[(n - 1) % TASK_KINDS.length]);
      expect(checkTask(t, String(t.answer))).toBe(true);
      if (t.choices) {
        expect(new Set(t.choices.map((c) => c.de)).size).toBe(t.choices.length);
        expect(t.choices.length).toBeGreaterThanOrEqual(3);
        expect(checkTask(t, String((t.answer % t.choices.length) + 1))).toBe(false);
      }
    }
  });
});
