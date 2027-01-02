import { describe, expect, it } from 'vitest';
import { checkAnswer, type Level } from '../src/sim-core/bio';
import { CORES, coreOf, depositYears, expectedFinds, FEATURES, match, overlap, preserved, readChoices, rightCount, SEQUENCE, SPAN, STAGE_AT, stageOf, writeChoice } from '../src/simulations/biologie/fossilien/model';
import { KINDS, makeTask } from '../src/simulations/biologie/fossilien/tasks';

describe('fossilien: Modelle', () => {
  it('ohne rasche Bedeckung bleibt nichts, am Meeresgrund reicht am wenigsten', () => {
    for (const p of ['1', '2', '3', '4'] as const) {
      expect(preserved(p, 0)).toBe(false);
      expect(preserved(p, 100)).toBe(true);
    }
    expect(preserved('3', 40)).toBe(true);
    expect(preserved('1', 40)).toBe(false);
    expect(STAGE_AT.map(stageOf)).toEqual([0, 1, 2, 3, 4]);
  });
  it('Bohrkerne passen bei der richtigen Verschiebung, mit Lücke nie ganz', () => {
    const m = match(CORES['1'], CORES['3'], 2);
    expect(m.hit).toBe(m.common.length);
    expect(m.common.length).toBeGreaterThan(1);
    expect(match(CORES['1'], CORES['3'], 0).hit).toBe(0);
    for (const other of ['2', '4'] as const)
      for (let v = -3; v <= 3; v++) {
        const x = match(CORES['1'], coreOf(other, other === '2'), v);
        expect(x.hit).toBeLessThan(x.common.length);
      }
    for (const core of Object.values(CORES)) expect(core.every((i, k) => i < SEQUENCE.length && (k === 0 || i > core[k - 1]!))).toBe(true);
  });
  it('Zeitfenster: Überschneidung der Lebensspannen', () => {
    expect(overlap(['trilobit', 'ammonit'])).toEqual([409, 252]);
    expect(overlap(['trilobit', 'archaeo'])).toBeNull();
    expect(overlap(['quasten'])).toEqual([410, 0]);
    expect(SPAN.trilobit[1]).toBe(252);
    expect(SPAN.ammonit[1]).toBe(66);
  });
  it('Zuordnungen werden gespeichert und gezählt', () => {
    let z = '';
    z = writeChoice(z, 'tikt', 3, 'b');
    expect(z).toBe('---b--');
    expect(readChoices(z, 'tikt')[3]).toBe('b');
    expect(rightCount(FEATURES.tikt.join(''), 'tikt')).toBe(6);
    expect(rightCount('aaabb', 'arch')).toBe(5);
  });
  it('Prüfwerte aus dem Steckbrief', () => {
    expect(depositYears(10, 0.05)).toBeCloseTo(200000, 6);
    expect(expectedFinds(1e6, 1, 10, 5)).toBeCloseTo(50, 9);
  });
});

describe('fossilien: Aufgaben', () => {
  const nums = (s: string) => (s.replace(/(\d)[ ,.](?=000)/g, '$1').match(/\d+(?:[.,]\d+)*/g) ?? []).map((x) => x.replace(/[.,]/g, '')).sort();
  it('mindestens 12 Arten', () => {
    expect(new Set([...KINDS.grund, ...KINDS.erhoeht]).size).toBeGreaterThanOrEqual(12);
  });
  it('sind eindeutig, in beiden Sprachen gleich und prüfbar', () => {
    for (const level of ['grund', 'erhoeht'] as Level[])
      for (let n = 1; n <= 1400; n++) {
        const t = makeTask(n, level);
        expect(t.kind).toBe(KINDS[level][(n - 1) % 7]);
        expect(nums(t.question.en), t.question.de).toEqual(nums(t.question.de));
        if (t.choices) {
          expect(new Set(t.choices.map((c) => c.de)).size).toBe(4);
          expect(new Set(t.choices.map((c) => c.en)).size).toBe(4);
          expect(checkAnswer(t, String(t.answer))).toBe(true);
          expect(checkAnswer(t, String((t.answer % 4) + 1))).toBe(false);
        } else {
          expect(t.answer).toBeLessThan(1000);
          expect(checkAnswer(t, String(Math.round(t.answer * 100) / 100).replace('.', ','))).toBe(true);
          expect(checkAnswer(t, String(t.answer * 1.5 + 1))).toBe(false);
        }
      }
  });
});
