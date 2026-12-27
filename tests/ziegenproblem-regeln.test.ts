import { describe, expect, it } from 'vitest';
import { seededRandom } from '../src/sim-core';
import {
  bertrand,
  drawCoin,
  emptyTally,
  guardRound,
  hundredGame,
  ruleCells,
  ruleChance,
  RULES,
  runRule,
  switchProbabilityPartial,
} from '../src/simulations/mathematik/ziegenproblem/model';
import { ADVANCED_TYPES, BASIC_TYPES, checkTask, makeTask, parseAnswer } from '../src/simulations/mathematik/ziegenproblem/tasks';

describe('Ziegenproblem: Regeln der Moderation', () => {
  it('jede Regel verteilt das Einheitsquadrat vollständig (6 Sechstel, je Autotür 2)', () => {
    for (const rule of RULES) {
      for (let car = 0; car < 3; car++) expect(ruleCells(rule).filter((c) => c.car === car).reduce((s, c) => s + c.sixths, 0)).toBe(2);
    }
  });

  it('liefert die von Hand gerechneten Werte', () => {
    expect(ruleChance('knows').switch).toEqual({ num: 2, den: 3 });
    expect(ruleChance('knows').stay).toEqual({ num: 1, den: 3 });
    expect(ruleChance('random').switch).toEqual({ num: 1, den: 2 });
    expect(ruleChance('mean').switch).toEqual({ num: 0, den: 1 });
    expect(ruleChance('mean').stay).toEqual({ num: 1, den: 1 });
    expect(ruleChance('nice').switch).toEqual({ num: 1, den: 1 });
    expect(ruleChance('lazy').switch).toEqual({ num: 2, den: 3 });
    expect(ruleChance('lazy', 2).switch).toEqual({ num: 1, den: 2 }); // Tür 3 offen
    expect(ruleChance('lazy', 1).switch).toEqual({ num: 1, den: 1 }); // Tür 2 offen
  });

  it('wird durch Simulation bestätigt', () => {
    for (const rule of RULES) {
      const t = emptyTally();
      runRule(rule, 60_000, seededRandom(17), t);
      const c = ruleChance(rule).switch;
      expect(t.switchWins / t.counted).toBeCloseTo(c.num / c.den, 2);
    }
    const t = emptyTally();
    runRule('lazy', 60_000, seededRandom(3), t);
    expect(t.byDoor[1].w / t.byDoor[1].n).toBeCloseTo(0.5, 2);
    expect(t.byDoor[0].w).toBe(t.byDoor[0].n);
    const m = emptyTally();
    runRule('mean', 30_000, seededRandom(4), m);
    expect(m.counted / m.games).toBeCloseTo(1 / 3, 2);
  });

  it('nur eine von vier Türen offen: 3/8; alle bis auf eine: (n − 1)/n', () => {
    expect(switchProbabilityPartial(4, 1)).toBeCloseTo(3 / 8, 12);
    expect(switchProbabilityPartial(3, 1)).toBeCloseTo(2 / 3, 12);
    expect(switchProbabilityPartial(100, 98)).toBeCloseTo(99 / 100, 12);
  });

  it('100 Türen: verbleibende Tür ist das Auto, außer man hat es schon', () => {
    for (let g = 1; g <= 50; g++) {
      const { car, remaining } = hundredGame(g, 36, seededRandom);
      if (car !== 36) expect(remaining).toBe(car);
      else expect(remaining).not.toBe(36);
    }
  });
});

describe('Ziegenproblem: verwandte Rätsel', () => {
  it('Schachteln: 2/3, auch in der Simulation', () => {
    expect(bertrand()).toEqual({ num: 2, den: 3 });
    const r = seededRandom(8);
    let gold = 0;
    let both = 0;
    for (let i = 0; i < 60_000; i++) {
      const d = drawCoin(r);
      if (!d.gold) continue;
      gold++;
      if (d.otherGold) both++;
    }
    expect(both / gold).toBeCloseTo(2 / 3, 2);
  });

  it('Gefangene: nennt die Wache B, kommt A mit 1/3 frei', () => {
    const r = seededRandom(9);
    let b = 0;
    let a = 0;
    for (let i = 0; i < 60_000; i++) {
      const g = guardRound(r);
      expect(g.named).not.toBe(g.pardoned);
      if (g.named !== 1) continue;
      b++;
      if (g.pardoned === 0) a++;
    }
    expect(a / b).toBeCloseTo(1 / 3, 2);
  });
});

describe('Ziegenproblem: Üben', () => {
  it('hat 14 Aufgabenarten in zwei Niveaus', () => {
    expect(new Set([...BASIC_TYPES, ...ADVANCED_TYPES]).size).toBe(14);
  });

  it('nimmt Bruch, Dezimalzahl und Prozent an', () => {
    for (const raw of ['2/3', '0,667', '0.667', '66,7 %', '66,7']) expect(parseAnswer(raw, 'prob')).toBeCloseTo(2 / 3, 2);
    expect(parseAnswer('1,5', 'num')).toBe(1.5);
    for (const raw of ['', 'x', '1/0', '2/3/4']) expect(parseAnswer(raw, 'prob')).toBeNull();
  });

  it('jede Aufgabe ist mit ihrer eigenen Lösung richtig, Unsinn nicht', () => {
    for (const level of [1, 2] as const)
      for (let q = 1; q <= 140; q++) {
        const t = makeTask(q, level);
        const right = t.kind === 'prob' ? `${t.answer * 100} %` : String(t.answer);
        expect(checkTask(t, right).ok).toBe(true);
        expect(checkTask(t, '').got).toBeNull();
        if (t.options) {
          expect(t.answer).toBeGreaterThanOrEqual(1);
          expect(t.answer).toBeLessThanOrEqual(t.options.length);
        } else if (t.kind === 'prob') {
          expect(t.answer).toBeGreaterThan(0);
          expect(t.answer).toBeLessThanOrEqual(1);
          expect(checkTask(t, `${t.answer * 100 + 3} %`).ok).toBe(false);
        }
      }
  });

  it('gleiche Nummer, gleiche Aufgabe; Tausendertrennung gilt', () => {
    expect(makeTask(5, 2)).toEqual(makeTask(5, 2));
    const big = Array.from({ length: 300 }, (_, i) => makeTask(i + 1, 1)).find((t) => t.type === 'expected' && t.answer >= 1000);
    expect(big).toBeDefined();
    expect(checkTask(big!, big!.answer.toLocaleString('de-DE')).ok).toBe(true);
  });
});
