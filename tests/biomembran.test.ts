import { describe, expect, it } from 'vitest';
import { checkAnswer, type Level } from '../src/sim-core/bio';
import {
  addPoint, COUNT_MAX, FINDINGS, FITS, leak, MAX_POINTS, mixing, mobility, net, N_MAX, N_MIN, PASSIVE, PERMEABILITY, PER_BALL, points, proteinPlaces, PROTEINS_PER_CELL, PUMP, PUMP_STEPS, pumpState, route, split, structure, tau, TYPICAL, vesicle, way, YEARS,
} from '../src/simulations/biologie/biomembran/model';
import { KINDS, makeTask } from '../src/simulations/biologie/biomembran/tasks';

describe('biomembran: Selbstorganisation', () => {
  it('Schwänze, Anzahl und Umgebung bestimmen die Anordnung', () => {
    expect(structure(32, '2', 'w')).toBe('doppel');
    expect(structure(56, '2', 'w')).toBe('blaeschen');
    expect(structure(56, '1', 'w')).toBe('mizelle');
    expect(structure(56, '2', 'oel')).toBe('invers');
    expect(structure(56, '1', 'oel')).toBe('invers');
  });
  it('gezeichnet werden genau so viele Lipide wie angegeben', () => {
    for (let n = N_MIN; n <= N_MAX; n += 8) {
      const v = vesicle(n);
      expect(v.outer + v.inner).toBe(n);
      if (n >= 48) expect(v.outer).toBeGreaterThan(v.inner);
      for (const per of [PER_BALL.mizelle, PER_BALL.invers]) {
        const g = split(n, per);
        expect(g.reduce((a, b) => a + b, 0)).toBe(n);
        expect(Math.max(...g)).toBeLessThanOrEqual(per);
      }
    }
  });
});

describe('biomembran: Transport', () => {
  it('passiver Transport folgt dem Gefälle und braucht ohne Weg Proteine', () => {
    expect(net('o2', 12, 4, true)).toBe(1);
    expect(net('co2', 4, 12, true)).toBe(-1);
    expect(net('co2', 8, 8, true)).toBe(0);
    expect(net('na', 12, 3, false)).toBe(0);
    expect(net('glc', 12, 3, false)).toBe(0);
    expect(net('o2', 12, 3, false)).toBe(1);
    expect(route('glc', true)).toBe('carrier');
    expect(route('na', true)).toBe('kanal');
    expect(route('na', false)).toBe('keiner');
    expect(route('h2o', true)).toBe('wasserkanal');
  });
  it('typische Gefälle: Na⁺ hinein, K⁺ hinaus, O₂ hinein, CO₂ hinaus', () => {
    const dir = (s: keyof typeof TYPICAL) => net(s, TYPICAL[s][0], TYPICAL[s][1], true);
    expect([dir('na'), dir('k'), dir('o2'), dir('co2'), dir('glc')]).toEqual([1, -1, 1, -1, 1]);
    for (const s of PASSIVE) for (const n of TYPICAL[s]) expect(n).toBeLessThanOrEqual(COUNT_MAX);
  });
  it('Rangfolge der Durchlässigkeit', () => {
    expect(PERMEABILITY.o2).toBeGreaterThan(PERMEABILITY.h2o);
    expect(PERMEABILITY.h2o).toBeGreaterThan(PERMEABILITY.glc);
    expect(PERMEABILITY.glc).toBeGreaterThan(PERMEABILITY.na);
  });
  it('Pumpe: 3 Na⁺ hinaus, 2 K⁺ hinein je ATP, Reihenfolge stimmt', () => {
    expect(PUMP).toEqual({ naOut: 3, kIn: 2, atp: 1 });
    expect(pumpState(0)).toMatchObject({ open: 'innen', na: 'pumpe', k: 'aussen', atp: 'atp' });
    expect(pumpState(2)).toMatchObject({ open: 'aussen', na: 'aussen', atp: 'p' });
    expect(pumpState(3)).toMatchObject({ k: 'pumpe', atp: 'adp' });
    expect(pumpState(PUMP_STEPS - 1)).toMatchObject({ open: 'innen', na: 'aussen', k: 'innen' });
  });
});

describe('biomembran: Beweglichkeit', () => {
  it('Wärme und Doppelbindungen erhöhen die Beweglichkeit, Cholesterin dämpft', () => {
    for (let t = 0; t < 45; t++) expect(mobility(t + 1, 50, true)).toBeGreaterThan(mobility(t, 50, true));
    expect(mobility(15, 100, false)).toBeGreaterThan(mobility(15, 0, false));
    expect(mobility(37, 50, true)).toBeLessThan(mobility(37, 50, false));
    expect(mobility(5, 50, true)).toBeGreaterThan(mobility(5, 50, false));
  });
  it('Frye und Edidin: bei 37 °C nach 40 min über 90 % vermischt, in der Kälte kaum', () => {
    expect(mixing(40, 37, 50, true)).toBeGreaterThan(0.9);
    expect(mixing(40, 5, 50, false)).toBeLessThan(0.1);
    expect(mixing(40, 5, 50, true)).toBeLessThan(0.1);
    expect(mixing(40, 10, 50, true)).toBeLessThan(0.15);
    expect(mixing(0, 37, 50, true)).toBe(0);
    expect(tau(37, 50, true)).toBeCloseTo(17, 9);
  });
  it('Weg x = √(4Dt)', () => {
    expect(way(1)).toBeCloseTo(2, 9);
    expect(way(100)).toBeCloseTo(20, 9);
  });
  it('je 24 Proteine, alle bleiben in der Zelle', () => {
    const p = proteinPlaces();
    expect(p.filter((q) => q.side === 0)).toHaveLength(PROTEINS_PER_CELL);
    expect(p).toHaveLength(2 * PROTEINS_PER_CELL);
    for (const q of p) for (const [x, y] of [[q.x0, q.y0], [q.x1, q.y1]] as const) expect(Math.hypot(x, y)).toBeLessThanOrEqual(1);
    const left = p.filter((q) => q.side === 0);
    const right = p.filter((q) => q.side === 1);
    expect(Math.max(...left.map((q) => q.x0))).toBeLessThanOrEqual(Math.min(...right.map((q) => q.x0)));
  });
});

describe('biomembran: Rote Bete und Modelle', () => {
  it('Prüfwerte des Farbaustritts', () => {
    expect(leak(40)).toBeCloseTo(0.011, 3);
    expect(leak(58)).toBeCloseTo(0.5, 9);
    expect(leak(70)).toBeCloseTo(0.95, 2);
  });
  it('Messpunkte: sortiert, ohne Doppelte, begrenzt, ungültige fallen weg', () => {
    expect(points('60.20.x.200.20')).toEqual([20, 60]);
    expect(addPoint('20.60', 40)).toBe('20.40.60');
    expect(addPoint('20', 20)).toBe('20');
    let s = '';
    for (let t = 20; t <= 80; t += 5) s = addPoint(s, t);
    expect(points(s)).toHaveLength(MAX_POINTS);
    expect(s.length).toBeLessThanOrEqual(30);
  });
  it('das neueste Modell passt zu allen Befunden, jedes ältere zu weniger', () => {
    for (const f of FINDINGS) expect(FITS[f]['1972']).toBe('ja');
    const count = (y: (typeof YEARS)[number]) => FINDINGS.filter((f) => FITS[f][y] === 'ja').length;
    expect(count('1925')).toBeLessThan(count('1935'));
    expect(count('1935')).toBeLessThan(count('1972'));
  });
});

describe('biomembran: Aufgaben', () => {
  const nums = (s: string) => (s.match(/\d+(?:[.,]\d+)?/g) ?? []).map((x) => x.replace(',', '.')).sort();
  it('sind eindeutig, in beiden Sprachen gleich und richtig gerechnet', () => {
    for (const level of ['grund', 'erhoeht'] as Level[])
      for (let n = 1; n <= 180; n++) {
        const t = makeTask(n, level);
        expect(t.kind).toBe(KINDS[level][(n - 1) % 6]);
        expect(nums(t.question.en)).toEqual(nums(t.question.de));
        const d = t.data as Record<string, number>;
        if (t.choices) {
          expect(new Set(t.choices.map((c) => c.de)).size).toBe(t.choices.length);
          expect(new Set(t.choices.map((c) => c.en)).size).toBe(t.choices.length);
          expect(t.choices.length).toBe(4);
          expect(checkAnswer(t, String(t.answer))).toBe(true);
          expect(checkAnswer(t, String((t.answer % 4) + 1))).toBe(false);
        } else {
          expect(checkAnswer(t, String(t.answer))).toBe(true);
          expect(checkAnswer(t, String(t.answer * 1.5 + 1))).toBe(false);
        }
        if (t.kind === 'pumpe') expect(t.answer).toBe(d.atp! * d.per!);
        if (t.kind === 'lipidweg') expect(t.answer).toBeCloseTo(Math.sqrt(4 * d.s!), 9);
        if (t.kind === 'blaeschen') expect(t.answer + d.outer!).toBe(d.total!);
        if (t.kind === 'gefaelle') expect(t.choices![t.answer - 1]!.de).toBe(d.a! > d.i! ? 'nach innen' : 'nach außen');
      }
  });
});
