import { describe, expect, it } from 'vitest';
import {
  blocked,
  bubbles,
  C_AIR,
  effort,
  gains,
  gross,
  lampLight,
  lightCompensation,
  limiting,
  net,
  respiration,
  surplus,
  tempFactor,
  WINTER,
} from '../src/simulations/biologie/fotosynthese-faktoren/model';
import { bothNet, checkTask, compOf, KINDS, makeTask, type Level } from '../src/simulations/biologie/fotosynthese-faktoren/tasks';

const n = (I: number, C = 420, T = 25, leaf: 'sonne' | 'schatten' = 'sonne') => net({ I, C, T }, leaf);

describe('Fotosynthese: Prüfwerte aus dem Steckbrief', () => {
  it('Lichtkompensationspunkte', () => {
    expect(lightCompensation()).toBeCloseTo(30.9, 1);
    expect(lightCompensation(420, 25, 'schatten')).toBeCloseTo(6.1, 1);
    expect(n(lightCompensation()!)).toBeCloseTo(0, 10);
    expect(lightCompensation(50)).toBeNull();
  });
  it('Lichtkurven kreuzen sich', () => {
    expect(n(50)).toBeCloseTo(0.88, 2);
    expect(n(50, 420, 25, 'schatten')).toBeCloseTo(1.85, 2);
    expect(n(1000)).toBeCloseTo(20.1, 1);
    expect(n(1000, 420, 25, 'schatten')).toBeCloseTo(7.7, 1);
  });
  it('CO₂ hilft bei starkem Licht, kaum bei schwachem', () => {
    expect(n(1000, 200)).toBeCloseTo(12.6, 1);
    expect(n(1000, 1000)).toBeCloseTo(25.3, 1);
    expect(n(50, 200)).toBeCloseTo(0.8, 2);
    expect(n(50, 1000)).toBeCloseTo(0.91, 2);
  });
  it('Temperatur', () => {
    for (const [T, x] of [[10, 11.5], [25, 20.1], [35, 13.0], [40, 1.6]] as const) expect(n(1000, 420, T)).toBeCloseTo(x, 1);
    for (let T = 0; T <= 45; T++) expect(tempFactor(T)).toBeLessThanOrEqual(1 + 1e-12);
    expect(respiration(35)).toBeCloseTo(3, 10);
  });
  it('im Dunkeln und außerhalb der Grenzen bleibt nur die Atmung', () => {
    expect(n(0)).toBe(-1.5);
    expect(gross({ I: 1000, C: 50, T: 25 })).toBe(0);
    expect(gross({ I: 1000, C: 420, T: 42 })).toBe(0);
  });
});

describe('Fotosynthese: begrenzender Faktor, Versuch, Gewächshaus', () => {
  it('erkennt den Faktor, der am meisten bringt', () => {
    expect(limiting({ I: 40, C: 420, T: 22 })).toBe('I');
    expect(limiting({ I: 1800, C: 420, T: 25 })).toBe('C');
    expect(limiting({ I: 1200, C: 420, T: 8 })).toBe('T');
    expect(limiting({ I: 1000, C: 420, T: 38 })).toBe('T');
    // fehlen zwei Faktoren zugleich, hilft keiner allein
    for (const c of [{ I: 0, C: 50, T: 0 }, { I: 0, C: 50, T: 25 }, { I: 0, C: 420, T: 45 }, { I: 1000, C: 50, T: 0 }]) {
      expect(blocked(c)).toBe(true);
      expect(limiting(c)).toBeNull();
    }
    expect(blocked({ I: 0, C: 420, T: 25 })).toBe(false);
    expect(limiting({ I: 0, C: 420, T: 25 })).toBe('I');
    // zu warm: die Probe geht nach unten
    expect(gains({ I: 1000, C: 420, T: 38 }).find((g) => g.factor === 'T')!.value).toBe(34);
  });
  it('Lampe: doppelter Abstand, ein Viertel des Lichts', () => {
    expect(lampLight(40) / lampLight(20)).toBeCloseTo(0.25, 12);
    expect(bubbles(20)).toBe(43);
    expect(bubbles(40)).toBe(18);
    for (const d of [10, 20, 40, 60]) expect(bubbles(d, 'gruen')).toBeLessThan(bubbles(d, 'blau') + (d === 10 ? 1 : 0));
  });
  it('Gewächshaus: bester Überschuss liegt nicht am Rand der Regler', () => {
    let best = { s: -Infinity, I: 0, C: 0, T: 0 };
    for (let I = 0; I <= 2000; I += 50) for (let C = 50; C <= 1200; C += 50) for (let T = 0; T <= 45; T++) {
      const s = surplus({ I, C, T });
      if (s > best.s) best = { s, I, C, T };
    }
    expect(best.I).toBeGreaterThan(WINTER.I);
    expect(best.I).toBeLessThan(2000);
    expect(best.C).toBeGreaterThan(C_AIR);
    expect(best.C).toBeLessThan(1200);
    expect(best.T).toBeGreaterThan(WINTER.T);
    expect(best.T).toBeLessThan(30);
    expect(effort({ I: 100, C: 420, T: 5 }).sum).toBe(0);
  });
});

describe('Fotosynthese: Aufgaben', () => {
  const levels: Level[] = ['grund', 'erhoeht'];
  it('jede Aufgabe ist lösbar, eindeutig und zweisprachig', () => {
    for (const level of levels)
      for (let k = 1; k <= 400; k++) {
        const t = makeTask(k, level);
        expect(KINDS[level]).toContain(t.kind);
        expect(t.question.de).not.toBe(t.question.en);
        expect(t.question.de + t.solution.de).not.toMatch(/undefined|NaN|\{|\d\.\d/);
        expect(t.question.en + t.solution.en).not.toMatch(/undefined|NaN|\{|\d,\d/);
        if (t.choices) {
          expect(new Set(t.choices.map((c) => c.de)).size).toBe(t.choices.length);
          expect(new Set(t.choices.map((c) => c.en)).size).toBe(t.choices.length);
          for (let i = 1; i <= t.choices.length; i++) expect(checkTask(t, String(i))).toBe(i === t.answer);
        } else {
          expect(checkTask(t, t.answer.toFixed(1).replace('.', ','))).toBe(true);
          expect(checkTask(t, String(t.answer * 1.5 + 6))).toBe(false);
        }
        expect(checkTask(t, 'abc')).toBeNull();
      }
  });
  it('„Was bremst?“ ist deutlich', () => {
    for (const level of levels)
      for (let k = 1; k <= 400; k++) {
        const t = makeTask(k, level);
        if (t.kind !== 'bremse' && t.kind !== 'haus') continue;
        const c = { I: Number(t.data.I), C: Number(t.data.C), T: Number(t.data.T) };
        const g = gains(c).sort((a, b) => b.gain - a.gain);
        expect(g[0]!.factor).toBe(t.data.f);
        expect(g[0]!.gain).toBeGreaterThan(2 * g[1]!.gain);
      }
  });
  it('Blattvergleich und Kompensationspunkt stimmen mit dem Modell überein', () => {
    for (let k = 1; k <= 400; k++) {
      const t = makeTask(k, 'grund');
      if (t.kind !== 'blatt') continue;
      const b = bothNet(Number(t.data.I));
      expect(b.schatten > b.sonne ? 'schatten' : 'sonne').toBe(t.data.leaf);
    }
    for (let k = 1; k <= 400; k++) {
      const t = makeTask(k, 'erhoeht');
      if (t.kind !== 'komp') continue;
      const c = compOf(Number(t.data.pMax), Number(t.data.resp));
      expect(c).toBeGreaterThan(8);
      expect(c).toBeLessThan(95);
    }
  });
});
