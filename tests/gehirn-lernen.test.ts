import { describe, expect, it } from 'vitest';
import { checkAnswer, type Level } from '../src/sim-core/bio';
import { ACTS, AREA_OF, AREAS, at, chunks, digits, fallen, gain, known, reaction, savings, STEPS, strength, total } from '../src/simulations/biologie/gehirn-lernen/model';
import { KINDS, makeTask } from '../src/simulations/biologie/gehirn-lernen/tasks';

describe('gehirn-lernen: Modelle', () => {
  it('jeder Bereich kommt bei einer Tätigkeit vor', () => {
    for (const a of AREAS) expect(ACTS.some((x) => AREA_OF[x] === a)).toBe(true);
  });
  it('Reflex 30 ms, bewusste Reaktion 180 ms, Abschnitte lückenlos', () => {
    expect(total('reflex')).toBe(30);
    expect(total('bewusst')).toBe(180);
    expect(STEPS.reflex.some((s) => s.k === 'hirn')).toBe(false);
    expect(at('reflex', 0)).toEqual({ i: 0, u: 0 });
    expect(at('reflex', 13)!.i).toBe(2);
    expect(at('reflex', 30)).toBeNull();
    for (let t = 0; t < 180; t++) expect(at('bewusst', t)).not.toBeNull();
  });
  it('Fall-Lineal: Strecke und Zeit passen zusammen', () => {
    expect(reaction(20)).toBeCloseTo(201.9, 1);
    for (let s = 1; s <= 40; s++) expect(fallen(reaction(s))).toBeCloseTo(s, 9);
  });
  it('Ziffern: richtige Länge, keine doppelten hintereinander, neu je Runde', () => {
    for (let r = 1; r < 200; r++)
      for (const n of [3, 7, 12]) {
        const d = digits(r, n);
        expect(d).toMatch(new RegExp(`^\\d{${n}}$`));
        expect(/(\d)\1/.test(d)).toBe(false);
      }
    expect(digits(1, 6)).not.toBe(digits(2, 6));
    expect(chunks(9, true)).toBe(3);
    expect(chunks(10, true)).toBe(4);
    expect(chunks(7, false)).toBe(7);
  });
  it('Vergessen: Werte nach Ebbinghaus, Abstand hilft', () => {
    expect(savings(0)).toBe(1);
    expect(savings(1)).toBeGreaterThan(0.28);
    expect(savings(1)).toBeLessThan(0.36);
    expect(savings(6)).toBeCloseTo(0.25, 1);
    expect(savings(31)).toBeCloseTo(0.21, 1);
    expect(gain(3)).toBeGreaterThan(gain(0));
    expect(known(20, 3, 3)).toBeGreaterThan(known(20, 3, 0));
    expect(known(20, 3, 0)).toBeGreaterThan(known(20, 0, 0));
    for (let d = 0; d <= 30; d++) for (let n = 0; n <= 4; n++) for (let g = 0; g <= 7; g++) expect(known(d, n, g) > 0 && known(d, n, g) <= 1).toBe(true);
  });
  it('Verbindung: Übung stärkt, Pause schwächt, aber nicht auf den Anfang', () => {
    expect(strength(0)).toBe(1);
    expect(strength(10)).toBeGreaterThan(strength(5));
    expect(strength(10, 10)).toBeLessThan(strength(10));
    expect(strength(10, 20)).toBeGreaterThan(1);
  });
});

describe('gehirn-lernen: Aufgaben', () => {
  const nums = (s: string) => (s.match(/\d+(?:[.,]\d+)?/g) ?? []).map((x) => x.replace(',', '.')).sort();
  it('sind eindeutig, in beiden Sprachen gleich und richtig gerechnet', () => {
    for (const level of ['grund', 'erhoeht'] as Level[])
      for (let n = 1; n <= 210; n++) {
        const t = makeTask(n, level);
        expect(t.kind).toBe(KINDS[level][(n - 1) % 7]);
        expect(nums(t.question.en)).toEqual(nums(t.question.de));
        expect(nums(t.solution.en)).toEqual(nums(t.solution.de));
        const d = t.data as Record<string, number>;
        if (t.choices) {
          expect(new Set(t.choices.map((c) => c.de)).size).toBe(4);
          expect(new Set(t.choices.map((c) => c.en)).size).toBe(4);
          expect(checkAnswer(t, String(t.answer))).toBe(true);
          expect(checkAnswer(t, String((t.answer % 4) + 1))).toBe(false);
        } else {
          expect(checkAnswer(t, String(Math.round(t.answer * 10) / 10).replace('.', ','))).toBe(true);
          expect(checkAnswer(t, String(t.answer * 1.5))).toBe(false);
        }
        if (t.kind === 'lineal') expect(t.answer).toBeCloseTo(1000 * Math.sqrt((2 * d.s!) / 981), -0.1);
        if (t.kind === 'geschwindigkeit') expect(t.answer).toBeCloseTo(d.d! / (d.t! / 1000), 9);
        if (t.kind === 'faktor') expect(t.answer).toBeCloseTo(d.a! / 30, 9);
        if (t.kind === 'stuecke') expect(t.answer).toBe(Math.ceil(d.n! / 3));
      }
  });
});
