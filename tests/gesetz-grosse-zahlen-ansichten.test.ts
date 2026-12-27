import { describe, expect, it } from 'vitest';
import { formatNumber } from '../src/sim-core';
import {
  afterStreak,
  binomialPmf,
  coinSeries,
  cumulativeHeads,
  detectChance,
  faceCounts,
  fakePair,
  funnelHalfWidth,
  gaps,
  loadedProbs,
  madeUpSeries,
  probBetween,
  probRunAtLeast,
  ruleOfThumb,
  runStats,
  secretDie,
  seriesRandom,
  sumWays,
} from '../src/simulations/mathematik/gesetz-grosse-zahlen/model';
import { ADVANCED_TYPES, BASIC_TYPES, checkTask, makeTask } from '../src/simulations/mathematik/gesetz-grosse-zahlen/tasks';

describe('Münzreihen', () => {
  it('Abstände: 60 Kopf bei 100 Würfen, 540 bei 1000', () => {
    expect(gaps(60, 100)).toEqual({ abs: 10, rel: 0.1 });
    expect(gaps(540, 1000)).toEqual({ abs: 40, rel: 0.04 });
  });
  it('laufende Anzahl und reproduzierbar', () => {
    expect(Array.from(cumulativeHeads(Uint8Array.from([1, 0, 1, 1])))).toEqual([1, 1, 2, 3]);
    expect(Array.from(coinSeries(50, seriesRandom(3, 1)))).toEqual(Array.from(coinSeries(50, seriesRandom(3, 1))));
  });
  it('Stellen nach drei Mal Kopf (überlappend)', () => {
    // K K K K Z K K K Z: Stellen 3 (Kopf), 4 (Zahl), 8 (Zahl)
    const s = Uint8Array.from([1, 1, 1, 1, 0, 1, 1, 1, 0]);
    expect(afterStreak(s, 3)).toEqual({ positions: [3, 4, 8], heads: 1, tails: 2 });
    expect(afterStreak(s, 3, 4).positions).toEqual([3]);
  });
  it('nach einer Serie bleibt es etwa 50 %', () => {
    const s = coinSeries(200000, seriesRandom(1, 4));
    const r = afterStreak(s, 3);
    expect(Math.abs(r.heads / r.positions.length - 0.5)).toBeLessThan(0.01);
  });
  it('längste Serie und Wechsel', () => {
    expect(runStats([1, 1, 0, 0, 0, 1])).toEqual({ longest: 3, start: 2, changes: 2 });
  });
  it('ausgedachte Folgen: nie mehr als drei Gleiche, mehr Wechsel', () => {
    let changes = 0;
    for (let i = 1; i <= 200; i++) {
      const s = runStats(madeUpSeries(50, seriesRandom(i, 7)));
      expect(s.longest).toBeLessThanOrEqual(3);
      changes += s.changes;
    }
    expect(changes / 200).toBeGreaterThan(30);
  });
  it('Paare: genau eine Folge ist echt, beide Seiten kommen vor', () => {
    const sides = new Set(Array.from({ length: 30 }, (_, i) => fakePair(i + 1).real));
    expect(sides.size).toBe(2);
    expect(fakePair(2).a).toHaveLength(50);
  });
  it('Serienwahrscheinlichkeit, von Hand: 3 Würfe, Serie ≥ 2 → 3/4; ≥ 3 → 1/4', () => {
    expect(probRunAtLeast(3, 2)).toBeCloseTo(0.75, 12);
    expect(probRunAtLeast(3, 3)).toBeCloseTo(0.25, 12);
    expect(probRunAtLeast(2, 3)).toBe(0);
    expect(probRunAtLeast(50, 5)).toBeGreaterThan(0.8);
    expect(probRunAtLeast(50, 5)).toBeLessThan(0.84);
  });
});

describe('Würfel, Summe, Faustregel', () => {
  it('gezinkter Würfel: Summe 1, Sechs häufiger, Eins seltener', () => {
    const p = loadedProbs('m');
    expect(p.reduce((a, b) => a + b, 0)).toBeCloseTo(1, 12);
    expect(p[5]).toBe(0.24);
    expect(p[0]).toBeCloseTo(1 / 3 - 0.24, 12);
  });
  it('geheimer Würfel reproduzierbar, fair und gezinkt kommen vor', () => {
    const a = secretDie(1, 'm');
    expect(secretDie(1, 'm').loaded).toBe(a.loaded);
    expect(faceCounts(a.throws, 30).reduce((x, y) => x + y, 0)).toBe(30);
    expect(new Set(Array.from({ length: 20 }, (_, i) => secretDie(i + 1, 's').loaded)).size).toBe(2);
  });
  it('Binomialverteilung: n = 4, p = 0,5', () => {
    expect(binomialPmf(4, 0.5).map((x) => +x.toFixed(4))).toEqual([0.0625, 0.25, 0.375, 0.25, 0.0625]);
    // Krankenhaus: 15 Geburten, mehr als 60 % Jungen = mindestens 10: 4944/32768
    expect(probBetween(15, 0.5, 10, 15)).toBeCloseTo(4944 / 32768, 10);
  });
  it('mehr Würfe entlarven besser', () => {
    expect(detectChance('m', 30)).toBeLessThan(detectChance('m', 300));
    expect(detectChance('m', 3000)).toBeGreaterThan(0.99);
  });
  it('Augensumme', () => {
    expect([2, 7, 12].map(sumWays)).toEqual([1, 6, 1]);
    expect(Array.from({ length: 11 }, (_, i) => sumWays(i + 2)).reduce((a, b) => a + b, 0)).toBe(36);
  });
  it('1/√n ist nahe am 95-%-Trichter für p = 0,5', () => {
    expect(ruleOfThumb(400)).toBe(0.05);
    expect(Math.abs(funnelHalfWidth(0.5, 400) - 0.049)).toBeLessThan(1e-9);
  });
});

describe('Üben', () => {
  it('16 Arten in zwei Niveaus, Lösung besteht die Prüfung, Text zweisprachig', () => {
    expect(BASIC_TYPES.length + ADVANCED_TYPES.length).toBe(16);
    for (const level of [0, 1, 2] as const)
      for (let q = 1; q <= 120; q++) {
        const t = makeTask(q, level);
        for (const x of [t.question, t.solution, ...(t.options ?? [])]) {
          expect(x.de.trim()).not.toBe('');
          expect(x.en.trim()).not.toBe('');
          expect(x.de + x.en).not.toMatch(/NaN|undefined/);
        }
        const raw = t.kind === 'choice' ? String(t.answer) : t.kind === 'prob' ? `${+(t.answer * 100).toFixed(4)} %` : String(t.answer);
        expect(checkTask(t, raw).ok, `${level}/${q} ${t.type} ${raw}`).toBe(true);
        expect(checkTask(t, '').ok).toBe(false);
      }
  });
  it('Tausendertrennung', () => {
    for (let q = 1; q <= 80; q++) {
      const t = makeTask(q, 1);
      if (t.kind === 'num' && t.answer >= 1000) expect(checkTask(t, formatNumber(t.answer, 'de')).ok).toBe(true);
    }
  });
  it('Reihe 0 zeigt dieselben Zahlen wie vor dem Ausbau', () => {
    const t = makeTask(2, 0);
    expect(t.classic?.kind).toBe('estimate');
    expect(t.figure.kind).toBe('curve');
  });
});
