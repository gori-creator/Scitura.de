import { describe, expect, it } from 'vitest';
import { checkAnswer, type Level } from '../src/sim-core/bio';
import {
  account, craving, expectation, losers, meanLoss, newPath, oldPath, recovered, reward, response, ROUNDS, TRIALS, WEEKS,
} from '../src/simulations/biologie/sucht/model';
import { LINES } from '../src/simulations/biologie/sucht/scene-weg';
import { KINDS, makeTask } from '../src/simulations/biologie/sucht/tasks';

describe('sucht: Prüfwerte', () => {
  it('Überraschung 1 − V: Start 1,00, nach 5 Durchgängen 0,33, nach 10: 0,11', () => {
    expect(1 - expectation('immer', 0)).toBe(1);
    expect(1 - expectation('immer', 5)).toBeCloseTo(0.33, 2);
    expect(1 - expectation('immer', 10)).toBeCloseTo(0.11, 2);
  });
  it('Automat: 90 % Quote, im Mittel 100 Punkte Verlust nach 1000 Runden', () => {
    expect(meanLoss(ROUNDS, 90)).toBe(100);
    let sum = 0;
    for (let s = 1; s <= 400; s++) sum += account(s, 90)[ROUNDS]!;
    expect(sum / 400).toBeGreaterThan(-112);
    expect(sum / 400).toBeLessThan(-88);
    expect(losers(90, ROUNDS)).toBeGreaterThan(80);
    expect(losers(90, ROUNDS)).toBeLessThanOrEqual(100);
  });
  it('Hilfsangebote nur mit den belegten Nummern', () => {
    expect(LINES.map((l) => l.number)).toEqual(['116 111', '0800 111 0 111 · 0800 111 0 222', '0221 892031', '112']);
  });
});

describe('sucht: Modelle', () => {
  it('Erwartung bleibt zwischen 0 und 1; ohne Belohnung bleibt sie 0', () => {
    for (let n = 0; n <= TRIALS; n++) {
      expect(expectation('manchmal', n)).toBeGreaterThanOrEqual(0);
      expect(expectation('manchmal', n)).toBeLessThan(1);
      expect(expectation('nie', n)).toBe(0);
    }
    expect(Array.from({ length: TRIALS }, (_, i) => reward('manchmal', i)).reduce<number>((a, b) => a + b, 0)).toBe(10);
  });
  it('Gewöhnung: Antwort sinkt, Pause erholt teilweise', () => {
    expect(response(0)).toBe(1);
    expect(response(10)).toBeLessThan(response(5));
    expect(recovered(10, 0)).toBeCloseTo(response(10), 9);
    expect(recovered(10, 5)).toBeGreaterThan(response(10));
    expect(recovered(10, 10)).toBeLessThan(1);
  });
  it('Verlangen steigt mit passenden Auslösern und sinkt ohne Auslöser', () => {
    const full = craving('sofa', 'abend', 'langeweile', 'nichts');
    expect(full).toBeCloseTo(1, 9);
    expect(craving('bus', 'mittag', 'froh', 'nichts')).toBeCloseTo(0.1, 9);
    expect(craving('sofa', 'abend', 'langeweile', 'ausloeser')).toBeLessThan(craving('sofa', 'abend', 'langeweile', 'warten'));
    expect(craving('sofa', 'abend', 'langeweile', 'handlung')).toBe(full);
  });
  it('alter Weg wächst zu, verschwindet nicht; Rückfall lässt den neuen stehen; Hilfe wirkt', () => {
    for (let w = 1; w <= WEEKS; w++) {
      expect(oldPath(w)).toBeLessThan(oldPath(w - 1));
      expect(newPath(w, 1)).toBeGreaterThan(newPath(w - 1, 1));
      expect(newPath(w, 3)).toBeGreaterThan(newPath(w, 0));
    }
    expect(oldPath(WEEKS)).toBeGreaterThan(0.1);
    expect(oldPath(8, true)).toBeGreaterThan(oldPath(8));
  });
});

describe('sucht: Aufgaben', () => {
  const nums = (s: string) => (s.replace(/(\d)[   ](?=\d{3})/g, '$1').match(/\d+(?:[.,]\d+)?/g) ?? []).map((x) => x.replace(',', '.')).sort();
  it('je Niveau sieben Arten, eindeutig, zweisprachig gleich und richtig gerechnet', () => {
    for (const level of ['grund', 'erhoeht'] as Level[]) {
      expect(KINDS[level]).toHaveLength(7);
      for (let n = 1; n <= 210; n++) {
        const t = makeTask(n, level);
        expect(t.kind).toBe(KINDS[level][(n - 1) % 7]);
        const d = t.data as Record<string, number>;
        if (t.choices) {
          expect(new Set(t.choices.map((c) => c.de)).size).toBe(4);
          expect(new Set(t.choices.map((c) => c.en)).size).toBe(4);
          expect(checkAnswer(t, String(t.answer))).toBe(true);
          expect(checkAnswer(t, String((t.answer % 4) + 1))).toBe(false);
        } else {
          expect(nums(t.question.en)).toEqual(nums(t.question.de));
          expect(nums(t.solution.en)).toEqual(nums(t.solution.de));
          expect(Math.abs(t.answer)).toBeLessThan(1000);
          expect(checkAnswer(t, String(Math.round(t.answer * 100) / 100).replace('.', ','))).toBe(true);
          expect(checkAnswer(t, String(t.answer + 1))).toBe(false);
        }
        if (t.kind === 'erwartung') expect(t.answer).toBeCloseTo(1 - 0.8 ** d.n!, 9);
        if (t.kind === 'ueberraschung') expect(t.answer).toBeCloseTo(d.r! - d.e!, 9);
        if (t.kind === 'automat') expect(t.answer).toBe((d.n! * (100 - d.q!)) / 100);
        if (t.kind === 'zurueck') expect(t.answer).toBe((d.n! * d.q!) / 100);
      }
    }
  });
});
