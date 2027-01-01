import { describe, expect, it } from 'vitest';
import { checkAnswer, type Level } from '../src/sim-core/bio';
import { A4, areaPerHen, bestPair, cleanPairs, eggs, EGGS, FARMING, GOALS, laysHen, laysWild, lineage, LITTER, MAX_GEN, mean, MILK, milk, noSelection, PETS, RULES, SINCE, status } from '../src/simulations/biologie/haustiere/model';
import { KINDS, makeTask } from '../src/simulations/biologie/haustiere/tasks';

const bred = (goal: (typeof GOALS)[number]) => {
  let p = '';
  for (let i = 0; i < MAX_GEN; i++) p += bestPair(goal, lineage(p).at(-1)!);
  return lineage(p);
};
describe('haustiere: Modelle', () => {
  it('Auslese verschiebt den Mittelwert, ohne Auslese bleibt er nahe 100 %', () => {
    const at = (g: (typeof GOALS)[number]) => mean(g, bred(g).at(-1)!);
    expect(at('kurz')).toBeLessThan(0.65);
    expect(at('klein')).toBeLessThan(0.65);
    expect(at('gross')).toBeGreaterThan(1.35);
    for (const x of noSelection) expect(Math.abs(x - 1)).toBeLessThan(0.05);
  });
  it('gleicher Link zeigt dieselben Hunde; Junge liegen um den Mittelwert der Eltern', () => {
    expect(lineage('1234')).toEqual(lineage('1234'));
    expect(lineage('1234')).not.toEqual(lineage('1235'));
    let sum = 0;
    let n = 0;
    for (let a = 1; a <= LITTER; a++)
      for (let b = 1; b <= LITTER; b++) {
        if (a === b) continue;
        const [g0, g1] = lineage(`${a}${b}`);
        sum += mean('kurz', g1!) - (g0![a - 1]!.leg + g0![b - 1]!.leg) / 2;
        n++;
      }
    expect(Math.abs(sum / n)).toBeLessThan(0.02);
  });
  it('ungültige Paare werden abgeschnitten', () => {
    expect(cleanPairs('1122')).toBe('');
    expect(cleanPairs('12x4')).toBe('12');
    expect(cleanPairs('129')).toBe('12');
    expect(cleanPairs('12'.repeat(20)).length).toBe(MAX_GEN * 2);
  });
  it('Alter: der Hund ist das älteste Haustier und das einzige vor dem Ackerbau gesicherte', () => {
    for (const p of PETS) {
      expect(SINCE[p][0]).toBeLessThanOrEqual(SINCE[p][1]);
      if (p !== 'hund') expect(SINCE[p][1]).toBeLessThan(SINCE.hund[0]);
    }
    expect(PETS.filter((p) => status(p, FARMING + 500) === 'ja')).toEqual(['hund']);
    expect(PETS.every((p) => status(p, 0) === 'ja')).toBe(true);
  });
  it('Eier und Milch treffen die Jahreswerte', () => {
    expect(eggs(laysWild, 365)).toBe(EGGS.wild);
    expect(eggs(laysHen, 365)).toBe(EGGS.henne);
    expect(milk(1950)).toBe(MILK.a);
    expect(milk(2023)).toBe(MILK.b);
  });
  it('Haltung: Fläche je Henne', () => {
    expect(areaPerHen('boden')).toBeCloseTo(1111.1, 1);
    expect(areaPerHen('bio') / A4).toBeCloseTo(2.67, 2);
    expect(RULES.bio.run).toBe(4);
  });
});

describe('haustiere: Aufgaben', () => {
  const nums = (s: string) => (s.match(/\d+(?:[., ]\d+)*/g) ?? []).map((x) => x.replace(/[, ]/g, '')).sort();
  it('sind eindeutig, in beiden Sprachen gleich und richtig gerechnet', () => {
    for (const level of ['grund', 'erhoeht'] as Level[])
      for (let n = 1; n <= 210; n++) {
        const t = makeTask(n, level);
        expect(t.kind).toBe(KINDS[level][(n - 1) % 7]);
        expect(nums(t.question.en)).toEqual(nums(t.question.de));
        expect(nums(t.solution.en)).toEqual(nums(t.solution.de));
        if (t.choices) {
          expect(new Set(t.choices.map((c) => c.de)).size).toBe(4);
          expect(new Set(t.choices.map((c) => c.en)).size).toBe(4);
          expect(checkAnswer(t, String(t.answer))).toBe(true);
          expect(checkAnswer(t, String((t.answer % 4) + 1))).toBe(false);
        } else {
          expect(Number.isInteger(Math.round(t.answer * 1000) / 1000)).toBe(true);
          expect(checkAnswer(t, String(t.answer))).toBe(true);
          expect(checkAnswer(t, String(t.answer * 1.5))).toBe(false);
        }
        if (t.kind === 'eltern') {
          const legs = t.figure!.legs!;
          const pair = nums(t.choices![t.answer - 1]!.de).map((x) => legs[Number(x) - 1]!);
          const order = [...legs].sort((a, b) => ((t.data as { short: number }).short ? a - b : b - a));
          expect(pair.sort()).toEqual(order.slice(0, 2).sort());
        }
      }
  });
});
