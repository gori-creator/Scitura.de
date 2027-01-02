import { describe, expect, it } from 'vitest';
import { checkAnswer, type Level } from '../src/sim-core/bio';
import {
  AGE,
  aminoYield,
  beforeMidnight,
  clockText,
  daySeconds,
  EVENTS,
  FEATURES,
  LIKE,
  membranes,
  parseAnswers,
  parseGuesses,
  parseOrder,
  parseSamples,
  plausible,
  share,
  stickCm,
  writeAnswers,
  writeGuesses,
  writeSamples,
} from '../src/simulations/biologie/entstehung-leben/model';
import { KINDS, makeTask } from '../src/simulations/biologie/entstehung-leben/tasks';

describe('entstehung-leben: Modelle', () => {
  it('Ausbeute: 63 % nach 3 Tagen, 90 % nach 7 Tagen, Gegenproben ergeben nichts', () => {
    expect(share(3)).toBeCloseTo(0.632, 3);
    expect(share(7)).toBeCloseTo(0.903, 3);
    expect(aminoYield('ur', false, true, 7)).toBe(0);
    expect(aminoYield('ur', true, false, 7)).toBe(0);
    expect(aminoYield('luft', true, true, 7)).toBe(0);
    expect(aminoYield('neutral', true, true, 7)).toBeGreaterThan(0);
    expect(aminoYield('neutral', true, true, 7)).toBeLessThan(aminoYield('ur', true, true, 7) / 3);
  });
  it('Zeitachse wie im Steckbrief', () => {
    expect(clockText(daySeconds(AGE.strom))).toBe('05:20');
    expect(clockText(daySeconds(AGE.o2))).toBe('11:12');
    expect(clockText(daySeconds(AGE.tier))).toBe('21:07');
    expect(beforeMidnight(AGE.mensch)).toBeCloseTo(5.76, 2);
    expect(stickCm(AGE.o2)).toBeCloseTo(46.7, 1);
    const pos = EVENTS.map((e) => stickCm(AGE[e]));
    expect(pos).toEqual([...pos].sort((a, b) => a - b));
  });
  it('Reihenfolge: Bausteine zuerst, Ketten vor Vererbung, Bläschen offen', () => {
    for (const ok of ['1234', '1324', '1243']) expect(plausible(parseOrder(ok))).toBe(true);
    for (const no of ['2134', '3124', '1423', '1342', '123']) expect(plausible(parseOrder(no))).toBe(false);
    expect(parseOrder('11x92')).toEqual([1, 2]);
  });
  it('Werte im Link bleiben beim Lesen und Schreiben erhalten und Unsinn wird verworfen', () => {
    const s = 'u11-14.n01-7';
    expect(writeSamples(parseSamples(s))).toBe(s);
    expect(parseSamples('quatsch.u11-6')).toHaveLength(1);
    expect(parseSamples(Array(6).fill('u11-6').join('.'))).toHaveLength(4);
    expect(writeAnswers(parseAnswers('prot-z.dna-b.xx-b'))).toBe('dna-b.prot-z');
    expect(writeGuesses(parseGuesses('4-1000.0-222'))).toBe('0-222.4-1000');
  });
  it('Belege: nur die Proteine sprechen für das Zellplasma; nach der Aufnahme zwei Hüllen', () => {
    expect(FEATURES.filter((f) => LIKE[f] === 'z')).toEqual(['prot']);
    expect(membranes(0)).toBe(1);
    expect(membranes(1)).toBe(1);
    expect(membranes(2)).toBe(2);
    expect(membranes(4)).toBe(2);
  });
});

describe('entstehung-leben: Aufgaben', () => {
  const nums = (s: string) =>
    (s.replace(/(\d)[ ,](?=\d{3}(\D|$))/g, '$1').match(/\d+(?:[.,]\d+)?/g) ?? []).map((x) => x.replace(',', '.')).sort();
  it('sind eindeutig, in beiden Sprachen gleich und richtig gerechnet', () => {
    for (const level of ['grund', 'erhoeht'] as Level[])
      for (let n = 1; n <= 210; n++) {
        const t = makeTask(n, level);
        expect(t.kind).toBe(KINDS[level][(n - 1) % 7]);
        expect(nums(t.question.en), t.question.en).toEqual(nums(t.question.de));
        expect(nums(t.solution.en), t.solution.en).toEqual(nums(t.solution.de));
        const d = t.data as Record<string, number>;
        if (t.choices) {
          expect(new Set(t.choices.map((c) => c.de)).size).toBe(t.choices.length);
          expect(new Set(t.choices.map((c) => c.en)).size).toBe(t.choices.length);
          expect(checkAnswer(t, String(t.answer))).toBe(true);
          expect(checkAnswer(t, String((t.answer % t.choices.length) + 1))).toBe(false);
        } else {
          expect(checkAnswer(t, String(Math.round(t.answer * 100) / 100).replace('.', ','))).toBe(true);
          expect(checkAnswer(t, String(t.answer * 1.5 + 1))).toBe(false);
        }
        if (t.kind === 'ausbeute') expect(t.answer).toBeCloseTo(100 * (1 - Math.exp(-d.d! / 3)), 0);
        if (t.kind === 'uhr') expect(t.answer).toBeCloseTo(24 * (1 - d.a! / 4.5e9), 9);
        if (t.kind === 'stab') expect(t.answer).toBeCloseTo(100 * (1 - d.a! / 4.5e9), 9);
        if (t.kind === 'sekunden') expect(t.answer).toBeCloseTo((86400 * d.a!) / 4.5e9, 9);
      }
  });
});
