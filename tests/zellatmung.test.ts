import { describe, expect, it } from 'vitest';
import { checkAnswer, type Level } from '../src/sim-core/bio';
import { aerobicShare, after, ATP_KJ, carriers, chainAtp, chainState, CO2_PER_GRAM, efficiency, pathAtp, totalAtp, yeastGas, yeastRate } from '../src/simulations/biologie/zellatmung/model';
import { KINDS, makeTask } from '../src/simulations/biologie/zellatmung/tasks';

describe('zellatmung: Bilanz', () => {
  it('ergibt je Glucose 10 NADH, 2 FADH₂, 4 ATP und 6 CO₂ vor der Atmungskette', () => {
    expect(carriers()).toEqual({ atp: 4, nadh: 10, fadh2: 2, co2: 6 });
  });
  it('liefert 32 ATP (neue Werte) und 38 ATP (alte Bücher)', () => {
    expect(totalAtp('neu')).toBe(32);
    expect(totalAtp('alt')).toBe(38);
    expect(after(4, 'neu')).toEqual({ atp: 32, nadh: 0, fadh2: 0, co2: 6 });
    expect(after(0, 'neu').atp).toBe(0);
  });
  it('passt zur Protonenrechnung: 10 · 10 + 2 · 6 = 112 Protonen, geteilt durch 4 = 28 ATP', () => {
    expect((10 * 10 + 2 * 6) / 4).toBe(chainAtp(10, 2, 'neu'));
  });
  it('Gärung: 2 ATP, rund 2 %; Zellatmung rund 34 % der Energie', () => {
    expect(pathAtp('milch', 'neu')).toBe(2);
    expect(efficiency(2) * 100).toBeCloseTo((2 * ATP_KJ * 100) / 2870, 6);
    expect(efficiency(32) * 100).toBeCloseTo(34.0, 1);
  });
});

describe('zellatmung: Atmungskette, Hefe, Muskel', () => {
  it('ohne Sauerstoff kein ATP, mit Entkoppler Fluss und Wärme, aber kein ATP', () => {
    expect(chainState(false, false)).toMatchObject({ flow: 0, atp: 0 });
    const u = chainState(true, true);
    expect(u.atp).toBe(0);
    expect(u.flow).toBeGreaterThan(100);
    expect(u.heat).toBeGreaterThan(100);
  });
  it('Hefe: 1 g Glucose gibt höchstens 267 mL CO₂, ohne Zucker nichts', () => {
    expect(CO2_PER_GRAM).toBeCloseTo(266.7, 1);
    expect(yeastGas(1e6, 35, 1)).toBeCloseTo(266.7, 1);
    expect(yeastGas(60, 35, 0)).toBe(0);
  });
  it('Hefe arbeitet zwischen 30 und 42 °C am besten, kalt langsam, heiß fast nicht', () => {
    let best = 0;
    for (let t = 0; t <= 60; t++) if (yeastRate(t) > yeastRate(best)) best = t;
    expect(best).toBeGreaterThanOrEqual(30);
    expect(best).toBeLessThanOrEqual(42);
    expect(yeastRate(5)).toBeLessThan(0.2);
    expect(yeastRate(60)).toBeLessThan(0.01);
  });
  it('Anteil der Zellatmung steigt mit der Dauer; nach 75 s rund die Hälfte', () => {
    for (let s = 15; s <= 240; s += 5) expect(aerobicShare(s)).toBeGreaterThan(aerobicShare(s - 5));
    expect(aerobicShare(75)).toBe(51);
    expect(aerobicShare(10)).toBe(6);
  });
});

describe('zellatmung: Aufgaben', () => {
  it('sind eindeutig, lösbar und in beiden Sprachen gleich aufgebaut', () => {
    for (const level of ['grund', 'erhoeht'] as Level[])
      for (let n = 1; n <= 140; n++) {
        const t = makeTask(n, level);
        expect(t).toEqual(makeTask(n, level));
        expect(t.kind).toBe(KINDS[level][(n - 1) % KINDS[level].length]);
        expect(checkAnswer(t, String(t.answer).replace('.', ','))).toBe(true);
        if (t.choices) {
          expect(new Set(t.choices.map((c) => c.de)).size).toBe(t.choices.length);
          expect(new Set(t.choices.map((c) => c.en)).size).toBe(t.choices.length);
          expect(t.choices.length).toBeGreaterThanOrEqual(3);
          expect(checkAnswer(t, String((t.answer % t.choices.length) + 1))).toBe(false);
        } else {
          expect(checkAnswer(t, `${t.answer + t.tol + 1}`)).toBe(false);
          // jede Zahl der deutschen Aufgabe steht auch in der englischen
          const nums = (s: string) => (s.match(/\d+(?:[.,]\d+)?/g) ?? []).map((x) => x.replace(',', '.')).sort();
          expect(nums(t.question.de)).toEqual(nums(t.question.en));
        }
      }
  });
  it('rechnen richtig', () => {
    for (let n = 1; n <= 200; n++)
      for (const level of ['grund', 'erhoeht'] as Level[]) {
        const t = makeTask(n, level);
        const d = t.data as Record<string, number>;
        if (t.kind === 'atp') expect(t.answer).toBe(d.n! * d.per!);
        if (t.kind === 'kette') expect(t.answer).toBeCloseTo(d.a! * 2.5 + d.b! * 1.5, 9);
        if (t.kind === 'protonen') expect(t.answer).toBeCloseTo((d.a! * 10 + d.b! * 6) / 4, 9);
        if (t.kind === 'faktor') expect(t.answer).toBe(d.n! * 16);
        if (t.kind === 'gas') expect(t.answer).toBeCloseTo((d.m! / 180) * 48, 9);
        if (t.kind === 'wirkung') expect(t.answer).toBeCloseTo((d.n! * 30.5 * 100) / 2870, 9);
      }
  });
});

describe('Biologie-Kern: Eingaben prüfen', () => {
  const t = { choices: null, answer: 2.5, tol: 0.01 };
  it('nimmt Komma, Punkt, echtes Minus und eine Einheit', () => {
    expect(checkAnswer(t, '2,5')).toBe(true);
    expect(checkAnswer(t, ' 2.5 ATP')).toBe(true);
    expect(checkAnswer({ ...t, answer: -3 }, '−3 mV')).toBe(true);
  });
  it('lehnt Text, leere und doppelte Zahlen ab', () => {
    for (const s of ['', 'abc', '2,5,1', '1 2', '--3']) expect(checkAnswer(t, s)).toBeNull();
    expect(checkAnswer({ ...t, choices: [], answer: 1 }, '1 cm')).toBeNull();
  });
});
