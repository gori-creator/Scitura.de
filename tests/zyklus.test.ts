import { describe, expect, it } from 'vitest';
import { checkAnswer, type Level } from '../src/sim-core/bio';
import { CHANGES, GROWTH, HORMONES, hormone, lengthAt, lining, massAt, METHODS, ovulation, PASSAGE, phase, RATES, stageAt, STAGES, stateAt, type Hormone } from '../src/simulations/biologie/zyklus/model';
import { KINDS, makeTask } from '../src/simulations/biologie/zyklus/tasks';

/** Tag mit dem höchsten Wert, in Zehnteltagen abgesucht */
const peak = (h: Hormone, len: number, from = 1, to = len): number => {
  let best = from;
  for (let d = from; d <= to; d += 0.1) if (hormone(h, d, len) > hormone(h, best, len)) best = d;
  return best;
};

describe('zyklus: Hormone und Schleimhaut', () => {
  it('Reihenfolge der Gipfel: Östrogen, LH, Eisprung, Progesteron, bei jeder Länge', () => {
    for (let len = 24; len <= 35; len++) {
      const ov = ovulation(len);
      const e = peak('oestrogen', len);
      const l = peak('lh', len);
      const p = peak('progesteron', len);
      expect(e).toBeLessThan(l);
      expect(l).toBeLessThan(ov);
      expect(l).toBeGreaterThan(ov - 2);
      expect(p).toBeCloseTo(ov + 7, 0);
      for (const h of HORMONES)
        for (let d = 1; d <= len; d += 0.5) {
          expect(hormone(h, d, len)).toBeGreaterThan(0);
          expect(hormone(h, d, len)).toBeLessThanOrEqual(110);
        }
    }
  });
  it('ohne Befruchtung sinkt das Progesteron, mit Einnistung bleibt es hoch', () => {
    expect(hormone('progesteron', 28, 28)).toBeLessThan(15);
    expect(hormone('progesteron', 28, 28, true)).toBeGreaterThan(90);
    expect(hormone('progesteron', 10, 28, true)).toBe(hormone('progesteron', 10, 28));
  });
  it('die Schleimhaut wird dünner, dann dicker', () => {
    expect(lining(1, 28)).toBe(5);
    expect(lining(5, 28)).toBe(2);
    expect(lining(14, 28)).toBeCloseTo(10, 9);
    expect(lining(21, 28)).toBe(12);
  });
  it('Phasen', () => {
    expect([1, 5, 6, 13, 14, 15, 28].map((d) => phase(d, 28))).toEqual(['blutung', 'blutung', 'reifung', 'reifung', 'eisprung', 'gelbkoerper', 'gelbkoerper']);
    expect(phase(20, 34)).toBe('eisprung');
  });
});

describe('zyklus: Entwicklung, Pubertät, Verhütung', () => {
  it('Stadien und Zellzahlen wachsen mit der Zeit', () => {
    expect(stageAt(0).id).toBe('ei');
    expect(stageAt(2).cells).toBe(4);
    expect(stageAt(10).id).toBe('einnistung');
    for (let i = 1; i < STAGES.length; i++) {
      expect(STAGES[i]!.from).toBeGreaterThan(STAGES[i - 1]!.from);
      expect(STAGES[i]!.cells).toBeGreaterThanOrEqual(STAGES[i - 1]!.cells);
    }
  });
  it('Länge und Masse treffen die Richtwerte und nehmen nie ab', () => {
    for (const [w, l, m] of GROWTH) {
      expect(lengthAt(w)).toBeCloseTo(l, 9);
      expect(massAt(w)).toBeCloseTo(m, 9);
    }
    for (let w = 5; w <= 40; w++) {
      expect(lengthAt(w)).toBeGreaterThan(lengthAt(w - 1));
      expect(massAt(w)).toBeGreaterThanOrEqual(massAt(w - 1));
    }
  });
  it('Altersspannen enthalten das mittlere Alter', () => {
    for (const c of [...CHANGES.m, ...CHANGES.j]) {
      expect(c.to - c.from).toBeGreaterThanOrEqual(3);
      if (c.mid) expect(stateAt(c, c.mid)).toBe(1);
      expect(stateAt(c, 7)).toBe(0);
      expect(stateAt(c, 18)).toBe(2);
    }
  });
  it('fehlerfreie Anwendung ist nie schlechter als der Alltag; nur das Kondom schützt vor Infektionen', () => {
    for (const m of METHODS) expect(RATES[m].perfect).toBeLessThanOrEqual(RATES[m].typical);
    expect(METHODS.filter((m) => RATES[m].infection)).toEqual(['kondom']);
  });
});

describe('zyklus: Aufgaben', () => {
  const nums = (s: string) => (s.match(/\d+(?:[.,]\d+)?/g) ?? []).map((x) => x.replace(',', '.')).sort();
  it('sind eindeutig, in beiden Sprachen gleich und richtig gerechnet', () => {
    for (const level of ['grund', 'erhoeht'] as Level[])
      for (let n = 1; n <= 210; n++) {
        const t = makeTask(n, level);
        const d = t.data as Record<string, number>;
        expect(t.kind).toBe(KINDS[level][(n - 1) % KINDS[level].length]);
        expect(checkAnswer(t, String(t.answer).replace('.', ','))).toBe(true);
        expect(nums(t.question.de)).toEqual(nums(t.question.en));
        expect(nums(t.solution.de)).toEqual(nums(t.solution.en));
        if (t.choices) {
          expect(t.choices.length).toBeGreaterThanOrEqual(3);
          expect(new Set(t.choices.map((c) => c.de)).size).toBe(t.choices.length);
          expect(new Set(t.choices.map((c) => c.en)).size).toBe(t.choices.length);
        }
        if (t.kind === 'eisprung') expect(t.answer).toBe(d.len! - 14);
        if (t.kind === 'zyklustag') expect(t.answer).toBe(d.len! - 19);
        if (t.kind === 'teilung') expect(t.answer).toBe(2 ** d.n!);
        if (t.kind === 'pearl') {
          expect(Number.isInteger(t.answer)).toBe(true);
          expect(t.answer * 100).toBe(d.t! * d.n!);
        }
        if (t.kind === 'zunahme') expect(t.answer * 4).toBeCloseTo(massAt(d.w! + 4) - massAt(d.w!), 6);
        if (t.kind === 'plazenta') {
          const way = { kind: 'von der Mutter zum Kind', mutter: 'vom Kind zur Mutter', nein: 'gar nicht' }[PASSAGE[t.data.sub as keyof typeof PASSAGE]];
          expect(t.choices![t.answer - 1]!.de).toBe(way);
        }
      }
  });
});
