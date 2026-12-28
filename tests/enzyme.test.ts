import { describe, expect, it } from 'vitest';
import {
  apparentKm,
  apparentVmax,
  clearTime,
  distribute,
  enzymeShares,
  firstClear,
  fits,
  inhibitedRate,
  phPercent,
  rateAt,
  saturation,
  SUBSTRATES,
  T_OPT,
  tempFactor,
  tempPercent,
} from '../src/simulations/biologie/enzyme/model';
import { checkTask, KINDS, makeTask, type Level } from '../src/simulations/biologie/enzyme/tasks';
import { testDuration } from '../src/simulations/biologie/enzyme/scene-test';

describe('Enzyme: Sättigung und Hemmung', () => {
  it('Prüfwerte aus dem Steckbrief', () => {
    expect(rateAt(1)).toBeCloseTo(33.3, 1);
    expect(rateAt(2)).toBeCloseTo(50, 10);
    expect(rateAt(4)).toBeCloseTo(66.7, 1);
    expect(rateAt(18)).toBeCloseTo(90, 10);
    expect(rateAt(0)).toBe(0);
    expect(rateAt(2, 20)).toBeCloseTo(100, 10);
  });
  it('kompetitiv: K_M steigt, viel Substrat hebt die Hemmung fast auf', () => {
    expect(inhibitedRate(2, 'komp', 1)).toBeCloseTo(33.3, 1);
    expect(inhibitedRate(18, 'komp', 1)).toBeCloseTo(81.8, 1);
    expect(apparentKm('komp', 1)).toBe(4);
    expect(apparentVmax('komp', 1)).toBe(100);
  });
  it('nicht kompetitiv: v_max sinkt, K_M bleibt', () => {
    expect(inhibitedRate(2, 'nicht', 1)).toBeCloseTo(25, 10);
    expect(inhibitedRate(18, 'nicht', 1)).toBeCloseTo(45, 10);
    expect(apparentKm('nicht', 1)).toBe(2);
    expect(apparentVmax('nicht', 1)).toBe(50);
  });
  it('Teilchenbild und Kurve passen zusammen', () => {
    for (const kind of ['ohne', 'komp', 'nicht'] as const)
      for (const S of [0, 1, 4, 20])
        for (const I of [0, 1, 5]) {
          const s = enzymeShares(S, kind, I);
          expect(s.working + s.blocked + s.both + s.free).toBeCloseTo(1, 10);
          expect(100 * s.working).toBeCloseTo(inhibitedRate(S, kind, kind === 'ohne' ? 0 : I), 8);
        }
  });
  it('verteilt ganze Teilchen ohne Rest', () => {
    for (const a of [[0.5, 0.5], [0.333, 0.333, 0.334], [0.05, 0.95], [1, 0]]) expect(distribute(a, 10).reduce((x, y) => x + y, 0)).toBe(10);
  });
});

describe('Enzyme: Temperatur und pH-Wert', () => {
  it('Prüfwerte gegen 20 °C', () => {
    for (const [T, f] of [[10, 0.5], [30, 2], [40, 3.98], [50, 5.7], [60, 0.41]] as const) expect(Math.abs(tempFactor(T) - f)).toBeLessThan(0.006);
  });
  it('Optimum liegt am höchsten Punkt', () => {
    expect(T_OPT).toBeCloseTo(48.2, 0);
    for (let T = 0; T <= 80; T++) expect(tempPercent(T)).toBeLessThanOrEqual(100 + 1e-9);
  });
  it('Kälte schadet nicht, Hitze wirkt nach', () => {
    expect(tempFactor(30, 'kalt')).toBeCloseTo(tempFactor(30), 5);
    expect(tempPercent(30, 'heiss')).toBeLessThan(0.1);
  });
  it('pH-Prüfwerte und Optima', () => {
    expect(phPercent('pepsin', 3)).toBeCloseTo(68.8, 1);
    expect(phPercent('pepsin', 4)).toBeCloseTo(15.4, 1);
    expect(phPercent('amylase', 4.8)).toBeCloseTo(21.7, 1);
    for (const [id, opt] of [['pepsin', 2], ['amylase', 6.8], ['trypsin', 8]] as const) {
      expect(phPercent(id, opt)).toBeCloseTo(100, 10);
      for (let p = 0; p <= 12; p += 0.1) expect(phPercent(id, p)).toBeLessThanOrEqual(100 + 1e-9);
    }
    expect(phPercent('pepsin', 8)).toBeLessThan(0.01);
  });
});

describe('Enzyme: Passform und Versuch', () => {
  it('nur Milchzucker passt zur Lactase', () => {
    expect(Object.entries(SUBSTRATES).filter(([, s]) => fits(s)).map(([k]) => k)).toEqual(['lactose']);
  });
  it('Stärkeabbau: Zeiten aus dem Lernmaterial', () => {
    expect(clearTime(20, 6.8)).toBeCloseTo(8, 10);
    expect(firstClear(20, 6.8, 1)).toBe(8);
    expect(firstClear(30, 6.8, 1)).toBe(4);
    expect(firstClear(30, 6.8, 0.5)).toBe(4);
    expect(firstClear(70, 6.8, 2)).toBeNull();
    expect(firstClear(37, 2, 2)).toBeNull();
    expect(testDuration(2)).toBe(22);
  });
});

describe('Enzyme: Aufgaben', () => {
  const levels: Level[] = ['grund', 'erhoeht'];
  it('jede Aufgabe ist lösbar, eindeutig und zweisprachig', () => {
    for (const level of levels)
      for (let n = 1; n <= 400; n++) {
        const t = makeTask(n, level);
        expect(KINDS[level]).toContain(t.kind);
        expect(t.question.de).not.toBe(t.question.en);
        expect(t.question.de + t.solution.de).not.toMatch(/undefined|NaN|\{|\d\.\d/);
        expect(t.question.en + t.solution.en).not.toMatch(/undefined|NaN|\{|\d,\d/);
        if (t.choices) {
          expect(new Set(t.choices.map((c) => c.de)).size).toBe(t.choices.length);
          expect(new Set(t.choices.map((c) => c.en)).size).toBe(t.choices.length);
          expect(t.choices[t.answer - 1]).toBeDefined();
          for (let i = 1; i <= t.choices.length; i++) expect(checkTask(t, String(i))).toBe(i === t.answer);
        } else {
          expect(checkTask(t, t.answer.toFixed(1).replace('.', ','))).toBe(true);
          expect(checkTask(t, String(t.answer * 1.5 + 1))).toBe(false);
        }
        expect(checkTask(t, 'abc')).toBeNull();
      }
  });
  it('RGT-Aufgaben: ganze Zehnerschritte', () => {
    for (let n = 1; n <= 999; n++) {
      const t = makeTask(n, 'grund');
      if (t.kind !== 'rgt') continue;
      const { from, to, v0, v1, down } = t.data as Record<string, number>;
      expect((to! - from!) % 10).toBe(0);
      expect(v1).toBe(v0! * 2 ** ((to! - from!) / 10));
      expect(t.answer).toBe(down ? v0 : v1);
      expect(to).toBeLessThanOrEqual(40);
    }
  });
  it('Rechenaufgaben stimmen mit dem Modell überein', () => {
    for (let n = 1; n <= 300; n++) {
      const t = makeTask(n, 'erhoeht');
      const d = t.data as Record<string, number>;
      if (t.kind === 'saettigung') expect(t.answer).toBeCloseTo((100 * d.S!) / (d.km! + d.S!), 8);
      if (t.kind === 'zentren') expect(t.answer).toBeCloseTo(d.total! * saturation(d.S!, d.km!), 8);
      if (t.kind === 'hemmwert') expect(t.answer).toBeCloseTo(t.data.kind === 'komp' ? (100 * d.S!) / (2 * (1 + d.I!) + d.S!) : ((100 / (1 + d.I!)) * d.S!) / (2 + d.S!), 8);
    }
  });
});
