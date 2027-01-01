import { describe, expect, it } from 'vitest';
import { checkAnswer, type Level } from '../src/sim-core/bio';
import { bend, burning, carbon, cells, cleanGuess, DAYS, has, JARS, layers, MARKS, O2_AIR, O2_OUT, oxygen, particles, PROBES, rightGuess, root, score, setGuess, shoot, SIGNS, swell, THINGS, VERDICT } from '../src/simulations/biologie/kennzeichen-lebendiges/model';
import { WHY } from '../src/simulations/biologie/kennzeichen-lebendiges/names';
import { KINDS, makeTask } from '../src/simulations/biologie/kennzeichen-lebendiges/tasks';

describe('kennzeichen-lebendiges: Modelle', () => {
  it('genau die Lebewesen zeigen alle sechs Kennzeichen', () => {
    for (const t of THINGS) {
      expect(MARKS[t].length).toBe(SIGNS.length);
      expect(WHY[t].length).toBe(SIGNS.length);
      expect(MARKS[t].every(has)).toBe(VERDICT[t] === 'lebt' || VERDICT[t] === 'ruht');
    }
  });
  it('Entscheidungen: unvollständige und falsche Eingaben im Link schaden nicht', () => {
    expect(cleanGuess('')).toBe('------');
    expect(cleanGuess('jxn')).toBe('j-n---');
    expect(setGuess('', 2, 'n')).toBe('--n---');
    expect(rightGuess('kerze', 0, 'n')).toBe(true);
    expect(rightGuess('samen', 0, 'j')).toBe(true);
    expect(score('hund', 'jjjnnz')).toBe(3);
  });
  it('nur feucht und warm keimt die Bohne; die Wurzel kommt vor dem Spross', () => {
    for (const j of JARS) expect(root(j, DAYS) > 0).toBe(j === 'feucht');
    expect(root('feucht', 3)).toBeGreaterThan(0);
    expect(shoot('feucht', 3)).toBe(0);
    expect(swell('trocken', 9)).toBe(1);
    expect(swell('gekocht', 9)).toBeGreaterThan(1);
  });
  it('Atemversuch: Sauerstoff und Kohlenstoffdioxid', () => {
    for (const p of PROBES) expect(oxygen(p, 0)).toBe(O2_AIR);
    expect(oxygen('kerze', 24)).toBe(O2_OUT);
    expect(burning(14)).toBe(true);
    expect(burning(15)).toBe(false);
    expect(carbon('kerze', 24)).toBeCloseTo(3.33, 2);
    expect(carbon('keimend', 12)).toBeCloseTo(2, 9);
    expect(carbon('trocken', 24)).toBe(0);
  });
  it('Licht und Wachsen', () => {
    expect(bend(1, 0)).toBe(0);
    expect(bend(-0.5, 6)).toBeCloseTo(-bend(0.5, 6), 9);
    expect(bend(1, 12)).toBeGreaterThan(55);
    expect(cells(5)).toBe(32);
    expect(particles(0)).toBe(9);
    expect(layers(3)).toBe(4);
  });
});

describe('kennzeichen-lebendiges: Aufgaben', () => {
  const nums = (s: string) => (s.match(/\d+(?:[., ]\d+)*/g) ?? []).map((x) => x.replace(/[, ]/g, '.')).sort();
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
          expect(Number.isInteger(Math.round(t.answer * 1000) / 1000)).toBe(t.kind !== 'wurzel' || t.answer === 1);
          expect(checkAnswer(t, String(t.answer))).toBe(true);
          expect(checkAnswer(t, String(t.answer * 1.5))).toBe(false);
        }
        if (t.kind === 'lebt') expect(t.figure!.things!.filter((x) => MARKS[x].every(has)).length).toBe(1);
      }
  });
});
