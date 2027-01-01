import { describe, expect, it } from 'vitest';
import { checkAnswer, type Level } from '../src/sim-core/bio';
import { answer, bell, BEST_H, CASES, cleanTrials, climb, drops, imprint, nextOpen, ORIGIN, PECKS, rewarded, tested, times, withAnswer } from '../src/simulations/biologie/verhalten/model';
import { ORIGIN_NAMES } from '../src/simulations/biologie/verhalten/names';
import { KINDS, makeTask } from '../src/simulations/biologie/verhalten/tasks';

describe('verhalten: Modelle', () => {
  it('Attrappe: starker Kontrast wirkt am besten, Auswahl wird sauber gelesen', () => {
    expect(PECKS.schwarz).toBeGreaterThanOrEqual(PECKS.rot);
    expect(PECKS.rot).toBeGreaterThan(PECKS.weiss);
    expect(tested('rxrs')).toEqual(['rot', 'schwarz']);
  });
  it('Prägung: am besten bei 13 bis 16 Stunden, nach 28 Stunden keine', () => {
    const best = Array.from({ length: 36 }, (_, i) => i + 1).sort((a, b) => imprint(b) - imprint(a))[0]!;
    expect(best).toBeGreaterThanOrEqual(13);
    expect(best).toBeLessThanOrEqual(16);
    expect(imprint(28)).toBe(0);
    expect(imprint(40)).toBe(0);
    expect(imprint(1)).toBeLessThan(0.05);
  });
  it('Glocke: steigt mit Futter, sinkt ohne, höchstens 24 Durchgänge', () => {
    expect(bell('')).toEqual([0]);
    expect(bell('k')[1]).toBeCloseTo(0.3, 9);
    expect(bell('kkg')[3]).toBeCloseTo(0.51 * 0.8, 9);
    expect(bell('kkkkkkkk').at(-1)).toBeGreaterThan(0.9);
    expect(cleanTrials('kxg'.repeat(20))).toHaveLength(24);
  });
  it('Lernen am Erfolg: nur mit Futter schneller, seltener Lohn lernt langsamer, leere Kiste verlernt', () => {
    const a = times('immer', false);
    const z = times('zweite', false);
    expect(a[0]).toBe(60);
    for (let i = 1; i < a.length; i++) expect(a[i]).toBeLessThan(a[i - 1]!);
    expect(z[19]).toBeGreaterThan(a[19]!);
    expect(z[19]).toBeLessThan(30);
    expect(times('nie', false).every((t) => t === 60)).toBe(true);
    const e = times('immer', true);
    expect(e[19]).toBeGreaterThan(e[10]!);
    expect(rewarded(11, 'immer', true)).toBe(false);
  });
  it('Krähe: kleinster Aufstieg bei etwa 5 m', () => {
    expect(BEST_H).toBeCloseTo(4.98, 2);
    expect(climb(BEST_H)).toBeLessThan(climb(BEST_H - 0.1));
    expect(climb(BEST_H)).toBeLessThan(climb(BEST_H + 0.1));
    expect(drops(3)).toBeGreaterThan(drops(6));
  });
  it('Zuordnung: Zeichen werden gesetzt, nächster offener Fall gefunden', () => {
    expect(withAnswer('', 2, 'b')).toBe('--b-----');
    expect(answer('--b', 2)).toBe('b');
    expect(answer('xy', 0)).toBeNull();
    expect(nextOpen('aae-----', 0)).toBe(3);
    expect(nextOpen('aaaaaaaa', 4)).toBe(4);
    expect(CASES.map((c) => ORIGIN[c])).toHaveLength(8);
  });
});

describe('verhalten: Aufgaben', () => {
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
        if (t.kind === 'herkunft') expect(t.choices![t.answer - 1]).toEqual(ORIGIN_NAMES[ORIGIN[(t.data as Record<string, string>).c as (typeof CASES)[number]]]);
        if (t.kind === 'aufstieg') expect(t.answer).toBe(d.n! * d.h!);
        if (t.kind === 'bilanz') {
          expect(t.answer).toBeCloseTo(d.gain! - d.n! * d.cost!, 9);
          expect(t.answer).toBeGreaterThan(0);
        }
        if (t.kind === 'verlernen') expect(Math.abs(t.answer - 100 * d.q! ** d.n!)).toBeLessThan(0.051);
        if (t.kind === 'zeit') expect(checkAnswer(t, String(Math.round((1 - d.b! / d.a!) * 100)))).toBe(true);
        if (t.kind === 'guenstig') {
          const all = t.choices!.map((c) => nums(c.de).map(Number)).map(([a, b]) => a! * b!);
          expect(all.filter((x) => x === Math.min(...all))).toHaveLength(1);
          expect(all[t.answer - 1]).toBe(Math.min(...all));
        }
      }
  });
});
