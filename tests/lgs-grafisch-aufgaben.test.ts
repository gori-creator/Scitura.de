import { describe, expect, it } from 'vitest';
import { satisfies, solve, value } from '../src/simulations/mathematik/lgs-grafisch/model';
import { addLines, bikeAt, carAt, cost, factors, meeting, METHODS, plan, scale, SHOPPING, steps, SYSTEMS, tripSpan } from '../src/simulations/mathematik/lgs-grafisch/steps';
import { ADVANCED_TYPES, BASIC_TYPES, checkTask, makeTask, parseAnswer, sumText } from '../src/simulations/mathematik/lgs-grafisch/tasks';

describe('Gleichungssysteme: rechnerische Verfahren', () => {
  it('jedes Verfahren endet beim Schnittpunkt', () => {
    for (const { a, b } of SYSTEMS) {
      const sol = solve(a, b);
      for (const m of METHODS) {
        const list = steps(a, b, m, 'de');
        expect(list).toHaveLength(4);
        const text = list.flatMap((s) => s.lines.map((l) => l.text)).join(' ; ');
        expect(text).not.toMatch(/NaN|undefined|\+ −|-\d/);
        if (sol.kind === 'unique') {
          expect(satisfies(a, sol.x, sol.y) && satisfies(b, sol.x, sol.y)).toBe(true);
          expect(text).toContain('L = {(');
        } else expect(text).toContain(sol.kind === 'identical' ? '0 = 0' : 'falsch');
      }
    }
  });
  it('beim Addieren fällt y weg, die Summe geht durch den Schnittpunkt', () => {
    for (const { a, b } of SYSTEMS) {
      const [k1, k2] = factors(a, b);
      const sum = addLines(scale(a, k1), scale(b, k2));
      expect(sum.b).toBe(0);
      const sol = solve(a, b);
      if (sol.kind === 'unique') expect(satisfies(sum, sol.x, sol.y)).toBe(true);
    }
  });
  it('schreibt die Schritte wie im Heft', () => {
    const { a, b } = SYSTEMS[0]!;
    const t = (m: (typeof METHODS)[number]) => steps(a, b, m, 'de').map((s) => s.lines.map((l) => l.text));
    expect(t('equate')).toEqual([['I: y = −2x + 7', 'II: y = x + 1'], ['−2x + 7 = x + 1'], ['−3x = −6', 'x = 2'], ['y = −2 · 2 + 7 = 3', 'L = {(2 | 3)}']]);
    expect(t('insert')[1]).toEqual(['x − (−2x + 7) = −1']);
    expect(t('insert')[2]).toEqual(['3x = 6', 'x = 2']);
    expect(t('add')[1]).toEqual(['3x = 6']);
  });
});

describe('Gleichungssysteme: Einkauf und Treffpunkt', () => {
  it('vom Unterschied der Einkäufe bleibt nur eine Sorte übrig', () => {
    for (const s of SHOPPING) {
      const p = plan(s);
      expect(Number.isInteger(p.k)).toBe(true);
      expect(Math.min(p.rest.apples, p.rest.bananas)).toBe(0);
      const diff = Math.abs(p.k * cost(s.one, s) - cost(s.two, s));
      expect(cost(p.rest, s)).toBe(diff);
      expect(p.useless).toBe(diff === 0);
    }
    expect(SHOPPING.filter((s) => plan(s).useless)).toHaveLength(1);
  });
  it('am Treffpunkt sind Fahrrad und Auto am selben Ort, und er ist im Bild', () => {
    for (const toward of [true, false])
      for (let bike = 10; bike <= 30; bike += 5)
        for (let car = 50; car <= 120; car += 5)
          for (let gap = 5; gap <= 60; gap += 5) {
            const t = { toward, bike, car, gap };
            const m = meeting(t)!;
            const h = value(m.h);
            expect(bikeAt(t, h)).toBeCloseTo(carAt(t, h), 9);
            expect(bikeAt(t, h)).toBeCloseTo(value(m.km), 9);
            expect(tripSpan(t)).toBeGreaterThan(h);
            expect(tripSpan(t) * 60).toBeLessThanOrEqual(300);
            expect(carAt(t, tripSpan(t))).toBeGreaterThan(-1e-9);
          }
  });
});

describe('Gleichungssysteme: Aufgaben', () => {
  const all = ([1, 2] as const).flatMap((lv) => Array.from({ length: 400 }, (_, i) => makeTask(i + 1, lv)));
  it('alle Arten kommen vor, Lösungen gelten, falsche nicht', () => {
    expect(new Set(all.map((t) => t.type)).size).toBe(new Set([...BASIC_TYPES, ...ADVANCED_TYPES]).size);
    for (const t of all) {
      expect(Number.isFinite(t.answer), t.question.de).toBe(true);
      for (const s of [String(t.answer), String(t.answer).replace('.', ',').replace('-', '−')]) expect(checkTask(t, s).ok, `${t.question.de} ${s}`).toBe(true);
      expect(checkTask(t, String(t.answer + 1)).ok).toBe(false);
      if (!t.choices) expect(checkTask(t, String(-t.answer)).ok).toBe(t.answer === 0);
      else {
        expect(t.answer).toBeLessThanOrEqual(t.choices.length);
        expect(t.choices.length).toBeGreaterThan(1);
        expect(new Set(t.choices.map((c) => c.de)).size, t.question.de).toBe(t.choices.length);
      }
      for (const x of [t.question, t.solution, t.hint, ...(t.choices ?? [])]) for (const s of [x.de, x.en]) expect(s).not.toMatch(/NaN|undefined|-\d|Infinity|\+ −|--|\+ 0\b/);
    }
  });
  it('gezeichnete Geraden schneiden sich bei der Lösung', () => {
    for (const t of all) {
      const s = t.sketch;
      if (s.kind !== 'plot' || t.choices || t.type === 'never') continue;
      const [a, b] = s.lines;
      const x = (b!.t - a!.t) / (a!.m - b!.m);
      const y = a!.m * x + a!.t;
      const ok = [x, y].some((q) => Math.abs(q - t.answer) < 1e-6);
      expect(ok, `${t.question.de} ${x} ${y}`).toBe(true);
      expect(x > s.x[0] && x < s.x[1] && y > s.y[0] && y < s.y[1], t.question.de).toBe(true);
    }
  });
  it('wahr und falsch kommen etwa gleich oft vor', () => {
    const t = all.filter((x) => x.type === 'truth' || x.type === 'truthAdv');
    const yes = t.filter((x) => x.answer === 1).length / t.length;
    expect(yes).toBeGreaterThan(0.3);
    expect(yes).toBeLessThan(0.7);
  });
  it('liest Zahlen und schreibt Terme in üblicher Form', () => {
    expect(parseAnswer('−1/2')).toBe(-0.5);
    expect(parseAnswer('x = 2,5')).toBe(2.5);
    expect(parseAnswer('0,50 €')).toBe(0.5);
    expect(parseAnswer('€0.50')).toBe(0.5);
    expect(parseAnswer('30 min')).toBe(30);
    expect(parseAnswer('abc')).toBeNull();
    expect(sumText([[2, 'x'], [-1, 'y'], [0, '']], 'de')).toBe('2x − y');
    expect(sumText([[-0.5, 'x'], [3, '']], 'en')).toBe('−0.5x + 3');
  });
});
