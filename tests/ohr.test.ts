import { describe, expect, it } from 'vitest';
import { checkAnswer, type Level } from '../src/sim-core/bio';
import { allowedMinutes, audible, cupula, damageShown, dose, felt, freqAt, MEMBRANE_MM, mmFromBase, placeOf, PRESSURE_GAIN, T0, T1, timeDifference, upperLimit } from '../src/simulations/biologie/ohr/model';
import { KINDS, makeTask, ORDER } from '../src/simulations/biologie/ohr/tasks';

describe('ohr: Modelle', () => {
  it('Greenwood: 20 Hz an der Spitze, etwa 20 700 Hz am Steigbügel, etwa 1710 Hz in der Mitte', () => {
    expect(freqAt(0)).toBeCloseTo(19.8, 1);
    expect(freqAt(1)).toBeGreaterThan(20600);
    expect(freqAt(1)).toBeLessThan(20800);
    expect(Math.round(freqAt(0.5) / 10) * 10).toBe(1710);
    for (const f of [100, 1000, 8000]) expect(freqAt(placeOf(f))).toBeCloseTo(f, 6);
    expect(mmFromBase(8000)).toBeLessThan(mmFromBase(250));
    expect(mmFromBase(20)).toBeCloseTo(MEMBRANE_MM, 0);
  });
  it('Hörgrenze sinkt mit dem Alter', () => {
    expect(upperLimit(10)).toBe(20000);
    expect(upperLimit(50)).toBe(12000);
    expect(audible(15000, 15)).toBe(true);
    expect(audible(15000, 50)).toBe(false);
  });
  it('Lärm: 85 dB 8 h, je 3 dB halbiert', () => {
    expect(allowedMinutes(85)).toBe(480);
    expect(allowedMinutes(88)).toBe(240);
    expect(allowedMinutes(91)).toBe(120);
    expect(allowedMinutes(94)).toBe(60);
    expect(allowedMinutes(100)).toBe(15);
    expect(dose(100, 120)).toBe(8);
    expect(damageShown(0.9)).toBe(0);
    expect(damageShown(8)).toBeGreaterThan(damageShown(2));
    expect(damageShown(1e9)).toBeLessThanOrEqual(0.6);
  });
  it('Druckverstärkung etwa 22', () => {
    expect(PRESSURE_GAIN).toBeCloseTo(22.1, 6);
  });
  it('Laufzeit: 0,66 ms von der Seite, 0 von vorn und hinten, links negativ', () => {
    expect(timeDifference(90) * 1000).toBeCloseTo(0.656, 3);
    expect(timeDifference(0)).toBe(0);
    expect(timeDifference(180)).toBeCloseTo(0, 12);
    expect(timeDifference(-90)).toBeCloseTo(-timeDifference(90), 12);
    expect(timeDifference(150)).toBeCloseTo(timeDifference(30), 12);
  });
  it('Gallertkuppel: Ausschlag beim Start, Ruhe beim gleichmäßigen Drehen, Gegenausschlag beim Anhalten', () => {
    expect(cupula(1)).toBe(0);
    expect(cupula(T0 + 1)).toBeGreaterThan(0.7);
    expect(Math.abs(cupula(T1 - 0.5))).toBeLessThan(0.1);
    expect(cupula(T1 + 1)).toBeLessThan(-0.7);
    expect([felt(1), felt(T0 + 1), felt(14), felt(T1 + 1)]).toEqual([0, 1, 0, -1]);
  });
});

describe('ohr: Aufgaben', () => {
  const nums = (s: string) => (s.match(/\d+(?:[.,]\d+)?/g) ?? []).map((x) => x.replace(',', '.')).sort();
  it('mindestens 12 Arten, eindeutig, in beiden Sprachen gleich und richtig gerechnet', () => {
    expect(KINDS.grund.length + KINDS.erhoeht.length).toBeGreaterThanOrEqual(12);
    for (const level of ['grund', 'erhoeht'] as Level[])
      for (let n = 1; n <= 210; n++) {
        const t = makeTask(n, level);
        expect(t.kind).toBe(KINDS[level][(n - 1) % KINDS[level].length]);
        expect(nums(t.question.en)).toEqual(nums(t.question.de));
        expect(nums(t.solution.en)).toEqual(nums(t.solution.de));
        const d = t.data as Record<string, number>;
        if (t.choices) {
          expect(new Set(t.choices.map((c) => c.de)).size).toBe(4);
          expect(new Set(t.choices.map((c) => c.en)).size).toBe(4);
          expect(checkAnswer(t, String(t.answer))).toBe(true);
          expect(checkAnswer(t, String((t.answer % 4) + 1))).toBe(false);
        } else {
          expect(checkAnswer(t, String(Number(t.answer.toFixed(2))).replace('.', ','))).toBe(true);
          expect(checkAnswer(t, String(t.answer * 1.5))).toBe(false);
        }
        if (t.kind === 'zeit') expect(t.answer * 60).toBeCloseTo(480 / 2 ** ((d.db! - 85) / 3), 6);
        if (t.kind === 'verstaerkung') expect(t.answer).toBeCloseTo(d.a! * d.h!, 9);
        if (t.kind === 'dosis') expect(t.answer).toBeCloseTo((100 * d.min!) / d.t!, 6);
        if (t.kind === 'laufzeit') expect(t.answer).toBeCloseTo((d.cm! * 10) / 343, 9);
        if (t.kind === 'weg') {
          const right = t.choices![t.answer - 1]!.de;
          expect(ORDER.length).toBeGreaterThan(ORDER.indexOf(t.data.id as never) + 1);
          expect(right).toBeTruthy();
        }
      }
  });
});
