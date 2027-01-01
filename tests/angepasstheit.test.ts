import { describe, expect, it } from 'vitest';
import { checkAnswer, type Level } from '../src/sim-core/bio';
import { active, bodyTemp, camelTemp, cooled, halfTime, heatLoss, massAfter, MONTHS, outside, PENGUINS, ratio, savedWater } from '../src/simulations/biologie/angepasstheit/model';
import { KINDS, makeTask } from '../src/simulations/biologie/angepasstheit/tasks';

describe('angepasstheit: Modelle', () => {
  it('Winter: gleichwarm bleibt warm, Winterschlaf und Starre senken die Temperatur', () => {
    expect(bodyTemp('igel', 0)).toBe(35);
    expect(bodyTemp('igel', 4)).toBe(5);
    expect(bodyTemp('igel', 8)).toBe(35);
    for (let m = 0; m <= MONTHS; m += 0.1) {
      expect(bodyTemp('reh', m)).toBe(38);
      expect(bodyTemp('zauneidechse', m)).toBeGreaterThanOrEqual(4);
      expect(bodyTemp('zauneidechse', m)).toBeLessThan(16.1);
    }
    expect(outside(4.6)).toBeCloseTo(0.5, 9);
    expect(active('igel', 4)).toBe(false);
    expect(active('reh', 4)).toBe(true);
    expect(active('storch', 4)).toBe(false);
  });
  it('Igel wacht im Winterschlaf mehrmals kurz auf', () => {
    let n = 0;
    for (let i = 1; i <= 8000; i++) if (bodyTemp('igel', i / 1000) === 35 && bodyTemp('igel', (i - 1) / 1000) < 35) n++;
    expect(n).toBeGreaterThanOrEqual(5);
    expect(massAfter(1000)).toBeCloseTo(700, 9);
  });
  it('Würfel: Oberfläche je Volumen und Abkühlung', () => {
    expect(ratio(2)).toBe(3);
    expect(cooled(2, 0)).toBe(40);
    expect(cooled(2, halfTime(2))).toBeCloseTo(20, 6);
    expect(halfTime(8) / halfTime(2)).toBeCloseTo(4, 9);
    for (let t = 1; t <= 120; t++) expect(cooled(8, t)).toBeGreaterThan(cooled(2, t));
  });
  it('Pinguine: mit dem Abstand vom Äquator schwerer', () => {
    for (let i = 1; i < PENGUINS.length; i++) {
      expect(PENGUINS[i]!.lat).toBeGreaterThan(PENGUINS[i - 1]!.lat);
      expect(PENGUINS[i]!.m).toBeGreaterThan(PENGUINS[i - 1]!.m);
    }
  });
  it('Dämmung und Dromedar', () => {
    expect(heatLoss('fell', 4, -3)).toBeCloseTo(40, 9);
    expect(heatLoss('fett', 4, -3)).toBeCloseTo(200, 9);
    expect(heatLoss('nass', 4, -3)).toBeGreaterThan(heatLoss('fett', 4, -3));
    expect(camelTemp(6, 17)).toBeCloseTo(40, 9);
    expect(camelTemp(6, 5)).toBeCloseTo(34, 9);
    expect(savedWater(6)).toBeCloseTo(4.375, 9);
    expect(savedWater(0)).toBe(0);
  });
});

describe('angepasstheit: Aufgaben', () => {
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
          expect(checkAnswer(t, String(Math.round(t.answer * 100) / 100).replace('.', ','))).toBe(true);
          expect(checkAnswer(t, String(t.answer * 1.5))).toBe(false);
        }
        if (t.kind === 'gewicht') expect(t.answer).toBeCloseTo(0.7 * d.m!, 9);
        if (t.kind === 'quotient') expect(t.answer).toBeCloseTo((6 * d.a! ** 2) / d.a! ** 3, 9);
        if (t.kind === 'verlust') expect(t.answer).toBeCloseTo(((d.fur ? 0.04 : 0.2) * (37 - d.t!)) / (d.d! / 100), 9);
        if (t.kind === 'speicher') expect(t.answer).toBeCloseTo((d.m! * 3.5 * d.dt!) / 2400, 9);
        if (t.kind === 'puls') expect(t.answer).toBe((d.a! - d.b!) * 60);
      }
  });
});
